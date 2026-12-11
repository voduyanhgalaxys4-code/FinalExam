
const mongoose = require('mongoose');
const RenewalRequest = require('../models/RenewalRequest');
const BorrowRecord = require('../models/BorrowRecord');

const allowedStatuses = [
    'pending',
    'approved',
    'rejected',
    'cancelled'
];

// Lấy danh sách yêu cầu gia hạn
const getRenewals = async (req, res) => {
    try {
        const filter = {};

        if (req.user.role === 'reader') {
            filter.userId = req.user.id;

            if (
                req.query.userId &&
                req.query.userId !== req.user.id
            ) {
                return res.status(403).json({
                    message: 'You cannot view another reader’s renewal requests.'
                });
            }
        } else if (
            req.user.role === 'admin' ||
            req.user.role === 'librarian'
        ) {
            if (req.query.userId) {
                if (!mongoose.isValidObjectId(req.query.userId)) {
                    return res.status(400).json({
                        message: 'Invalid user ID.'
                    });
                }

                filter.userId = req.query.userId;
            }
        } else {
            return res.status(403).json({
                message: 'Access denied.'
            });
        }

        if (req.query.status) {
            if (!allowedStatuses.includes(req.query.status)) {
                return res.status(400).json({
                    message: 'Invalid renewal status.'
                });
            }

            filter.status = req.query.status;
        }

        const renewals = await RenewalRequest.find(filter)
            .populate('userId', 'name email')
            .populate({
                path: 'borrowRecordId',
                populate: {
                    path: 'bookCopyId',
                    populate: {
                        path: 'bookId',
                        select: 'title author'
                    }
                }
            })
            .sort({ createdAt: -1 });

        return res.status(200).json(renewals);
    } catch (error) {
        console.error('Update renewal error:', error);

        if (req.params.id && mongoose.isValidObjectId(req.params.id)) {
            try {
                await RenewalRequest.updateOne(
                    {
                        _id: req.params.id,
                        status: 'processing'
                    },
                    {
                        $set: {
                            status: 'pending',
                            processedAt: null
                        }
                    }
                );
            } catch (rollbackError) {
                console.error('Renewal rollback error:', rollbackError);
            }
        }

        return res.status(500).json({
            message: 'Unable to update renewal request.'
        });
    }
};

// Tạo yêu cầu gia hạn
const createRenewal = async (req, res) => {
    try {
        if (req.user.role !== 'reader') {
            return res.status(403).json({
                message: 'Only readers can request renewals.'
            });
        }

        const { borrowRecordId, requestedDueDate } = req.body;

        if (!mongoose.isValidObjectId(borrowRecordId)) {
            return res.status(400).json({
                message: 'Valid borrow record ID is required.'
            });
        }

        if (!requestedDueDate) {
            return res.status(400).json({
                message: 'Requested due date is required.'
            });
        }

        const newDueDate = new Date(requestedDueDate);

        if (Number.isNaN(newDueDate.getTime())) {
            return res.status(400).json({
                message: 'Requested due date must be a valid date.'
            });
        }

        const record = await BorrowRecord.findOne({
            _id: borrowRecordId,
            userId: req.user.id,
            status: 'active'
        });

        if (!record) {
            return res.status(404).json({
                message: 'Active borrow record not found.'
            });
        }

        if (newDueDate <= new Date(record.dueDate)) {
            return res.status(400).json({
                message: 'Requested due date must be later than the current due date.'
            });
        }

        const existingRequest = await RenewalRequest.findOne({
            borrowRecordId,
            status: 'pending'
        });

        if (existingRequest) {
            return res.status(409).json({
                message: 'A pending renewal request already exists.'
            });
        }

        const renewal = await RenewalRequest.create({
            borrowRecordId,
            userId: req.user.id,
            requestedDueDate: newDueDate,
            status: 'pending'
        });

        return res.status(201).json({
            message: 'Renewal request created successfully.',
            renewal
        });
    } catch (error) {
        console.error('Create renewal error:', error);

        if (error.code === 11000) {
            return res.status(409).json({
                message: 'A pending renewal request already exists.'
            });
        }

        return res.status(500).json({
            message: 'Unable to create renewal request.'
        });
    }
};

// Duyệt hoặc từ chối yêu cầu gia hạn
const updateRenewal = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body;

        if (!mongoose.isValidObjectId(id)) {
            return res.status(400).json({
                message: 'Invalid renewal request ID.'
            });
        }

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                message: 'Status must be approved or rejected.'
            });
        }

        const renewal = await RenewalRequest.findOneAndUpdate(
            {
                _id: id,
                status: 'pending'
            },
            {
                $set: {
                    status: 'processing',
                    processedAt: null
                }
            },
            { new: true }
        );

        if (!renewal) {
            const existing = await RenewalRequest.findById(id);

            if (!existing) {
                return res.status(404).json({
                    message: 'Renewal request not found.'
                });
            }

            return res.status(409).json({
                message: 'Renewal request has already been processed.'
            });
        }

        if (status === 'approved') {
            const record = await BorrowRecord.findOneAndUpdate(
                {
                    _id: renewal.borrowRecordId,
                    userId: renewal.userId,
                    status: 'active',
                    dueDate: { $lt: renewal.requestedDueDate }
                },
                {
                    $set: {
                        dueDate: renewal.requestedDueDate
                    }
                },
                { new: true }
            );

            if (!record) {
                await RenewalRequest.updateOne(
                    {
                        _id: id,
                        status: 'processing'
                    },
                    {
                        $set: {
                            status: 'rejected',
                            processedAt: new Date()
                        }
                    }
                );

                return res.status(409).json({
                    message: 'The borrow record is no longer active or the requested due date is invalid.'
                });
            }
        }

        const updatedRenewal = await RenewalRequest.findOneAndUpdate(
            {
                _id: id,
                status: 'processing'
            },
            {
                $set: {
                    status,
                    processedAt: new Date()
                }
            },
            { new: true }
        );

        if (!updatedRenewal) {
            return res.status(409).json({
                message: 'Unable to complete renewal processing.'
            });
        }

        return res.status(200).json({
            message: status === 'approved'
                ? 'Renewal request approved successfully.'
                : 'Renewal request rejected successfully.',
            renewal: updatedRenewal
        });
    } catch (error) {
        console.error('Update renewal error:', error);

        return res.status(500).json({
            message: 'Unable to update renewal request.'
        });
    }
};

module.exports = {
    getRenewals,
    createRenewal,
    updateRenewal
};
