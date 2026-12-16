(function () {
    const STORAGE_KEY = 'library-theme';

    function getSavedTheme() {
        try {
            const savedTheme = localStorage.getItem(STORAGE_KEY);
            return savedTheme === 'light' ? 'light' : 'dark';
        } catch (error) {
            return 'dark';
        }
    }

    function applyTheme(theme) {
        const selectedTheme = theme === 'light' ? 'light' : 'dark';

        document.documentElement.setAttribute('data-theme', selectedTheme);

        const button = document.getElementById('themeToggle');

        if (button) {
            button.textContent =
                selectedTheme === 'dark'
                    ? '☀️ Chế độ sáng'
                    : '🌙 Chế độ tối';

            button.setAttribute(
                'aria-label',
                selectedTheme === 'dark'
                    ? 'Chuyển sang chế độ sáng'
                    : 'Chuyển sang chế độ tối'
            );
        }
    }

    function initializeTheme() {
        const button = document.createElement('button');

        button.type = 'button';
        button.id = 'themeToggle';
        button.className = 'theme-toggle';

        document.body.appendChild(button);

        applyTheme(getSavedTheme());

        button.addEventListener('click', function () {
            const currentTheme =
                document.documentElement.getAttribute('data-theme');

            const newTheme = currentTheme === 'dark' ? 'light' : 'dark';

            applyTheme(newTheme);

            try {
                localStorage.setItem(STORAGE_KEY, newTheme);
            } catch (error) {
                console.warn('Không thể lưu chế độ giao diện.');
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initializeTheme);
    } else {
        initializeTheme();
    }
})();
