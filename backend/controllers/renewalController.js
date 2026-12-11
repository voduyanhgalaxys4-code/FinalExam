
const RenewalRequest = require('../models/RenewalRequest');
const BorrowRecord = require('../models/BorrowRecord');

// Lấy danh sách yêu cầu gia hạn
const getRenewals = async (req, res) => {
    try {
        const filter = {};

        // Reader chỉ xem yêu cầu gia hạn của mình
        if (req.user.role === 'reader') {
            filter.userId = req.user.id;
        } else if (req.query.userId) {
            filter.userId = req.query.userId;
        }

        if (req.query.status) {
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

        res.status(200).json(renewals);
    } catch (error) {
        res.status(500).json({
            message: 'Server error.',
            error: error.message
        });
    }
};

// Tạo yêu cầu gia hạn
const createRenewal = async (req, res) => {
    try {
        const userId = req.user.id;
        const { borrowRecordId, requestedDueDate } = req.body;

        if (!borrowRecordId || !requestedDueDate) {
            return res.status(400).json({
                message: 'Borrow record ID and requested due date are required.'
            });
        }

        const record = await BorrowRecord.findOne({
            _id: borrowRecordId,
            userId,
            status: 'active'
        });

        if (!record) {
            return res.status(404).json({
                message: 'Active borrow record not found.'
            });
        }

        const newDueDate = new Date(requestedDueDate);

        if (
            Number.isNaN(newDueDate.getTime()) ||
            newDueDate <= new Date(record.dueDate)
        ) {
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
            userId,
            requestedDueDate: newDueDate,
            status: 'pending'
        });

        res.status(201).json({
            message: 'Renewal request created successfully.',
            renewal
        });
    } catch (error) {
        res.status(400).json({
            message: 'Unable to create renewal request.',
            error: error.message
        });
    }
};

// Duyệt hoặc từ chối yêu cầu gia hạn
const updateRenewal = async (req, res) => {
    try {
        const { status } = req.body;

        if (!['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                message: 'Status must be approved or rejected.'
            });
        }

        const renewal = await RenewalRequest.findOneAndUpdate(
            {
                _id: req.params.id,
                status: 'pending'
            },
            {
                $set: {
                    status,
                    processedAt: new Date()
                }
            },
            { new: true }
        );

        if (!renewal) {
            const existing = await RenewalRequest.findById(req.params.id);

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
                    status: 'active'
                },
                {
                    $set: {
                        dueDate: renewal.requestedDueDate
                    }
                },
                { new: true }
            );

            if (!record) {
                renewal.status = 'rejected';
                await renewal.save();

                return res.status(409).json({
                    message: 'The borrow record is no longer active. Renewal was not applied.'
                });
            }
        }

        res.status(200).json({
            message: status === 'approved'
                ? 'Renewal request approved successfully.'
                : 'Renewal request rejected successfully.',
            renewal
        });
    } catch (error) {
        res.status(400).json({
            message: 'Unable to update renewal request.',
            error: error.message
        });
    }
};

module.exports = {
    getRenewals,
    createRenewal,
    updateRenewal
};
