// Main navigation behavior
document.addEventListener('DOMContentLoaded', function() {
    updateDateTime();
    setInterval(updateDateTime, 1000);

    bindContentFrameEnhancer();
    loadPage('pages/dashboard.html');
    initDropdownMenus();
});

function closeAllDropdownMenus(exceptItem = null) {
    document.querySelectorAll('.nav-item.dropdown.show').forEach(item => {
        if (item !== exceptItem) {
            item.classList.remove('show');
        }
    });
}

function initDropdownMenus() {
    const dropdownItems = document.querySelectorAll('.nav-item.dropdown');

    dropdownItems.forEach(item => {
        let hideTimeout;
        const navLink = item.querySelector('.nav-link');

        item.addEventListener('mouseenter', function() {
            clearTimeout(hideTimeout);
            closeAllDropdownMenus(this);
            this.classList.add('show');
        });

        item.addEventListener('mouseleave', function() {
            const self = this;
            hideTimeout = setTimeout(() => {
                self.classList.remove('show');
            }, 200);
        });

        const dropdownMenu = item.querySelector('.dropdown-menu');
        if (!dropdownMenu) {
            return;
        }

        if (navLink) {
            navLink.addEventListener('click', function(event) {
                event.preventDefault();
                event.stopPropagation();

                const shouldOpen = !item.classList.contains('show');
                closeAllDropdownMenus(item);
                item.classList.toggle('show', shouldOpen);
            });
        }

        dropdownMenu.addEventListener('mouseenter', function() {
            clearTimeout(hideTimeout);
            item.classList.add('show');
        });

        dropdownMenu.addEventListener('mouseleave', function() {
            hideTimeout = setTimeout(() => {
                item.classList.remove('show');
            }, 100);
        });

        dropdownMenu.querySelectorAll('.dropdown-item').forEach(link => {
            link.addEventListener('click', function() {
                item.classList.remove('show');
            });
        });
    });

    document.addEventListener('click', function(event) {
        if (!event.target.closest('.nav-item.dropdown')) {
            closeAllDropdownMenus();
        }
    });
}

function updateDateTime() {
    const now = new Date();
    const dateTimeStr = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}:${String(now.getSeconds()).padStart(2, '0')}`;

    const datetimeElement = document.getElementById('datetime');
    if (datetimeElement) {
        datetimeElement.textContent = dateTimeStr;
    }
}

function enhancePageTables(doc) {
    if (!doc) {
        return;
    }

    doc.querySelectorAll('table.data-table').forEach(table => {
        table.classList.add('wms-list-table');

        const lastHeader = table.querySelector('thead th:last-child');
        const headerText = lastHeader ? lastHeader.textContent.replace(/\s+/g, '') : '';
        const inSeparatedActionWrap = table.closest('.table-side-wrap');
        const isOperationTable = lastHeader && (headerText.includes('操作') || lastHeader.classList.contains('operation-header'));

        table.classList.toggle('wms-fixed-operation', Boolean(isOperationTable && !inSeparatedActionWrap));
    });
}

function bindContentFrameEnhancer() {
    const contentFrame = document.getElementById('content-frame');
    if (!contentFrame || contentFrame.dataset.tableEnhancerBound === 'true') {
        return;
    }

    const applyEnhancements = () => {
        try {
            enhancePageTables(contentFrame.contentDocument);
        } catch (error) {
            console.warn('table enhancement skipped', error);
        }
    };

    contentFrame.addEventListener('load', function() {
        applyEnhancements();
        contentFrame.style.opacity = '1';

        const doc = contentFrame.contentDocument;
        if (!doc || doc.__wmsTableObserverBound) {
            return;
        }

        const observer = new MutationObserver(() => {
            applyEnhancements();
        });

        observer.observe(doc.body, {
            childList: true,
            subtree: true
        });

        doc.__wmsTableObserverBound = true;
    });

    contentFrame.dataset.tableEnhancerBound = 'true';
}

function loadPage(pageUrl) {
    const contentFrame = document.getElementById('content-frame');
    const navItems = document.querySelectorAll('.nav-item');

    contentFrame.style.opacity = '0.5';

    navItems.forEach(item => item.classList.remove('active'));

    const pageMap = {
        'dashboard.html': 0,
        'basic-config.html': 1,
        'pallet-management.html': 1,
        'warehouse-config.html': 1,
        'process-route-config.html': 1,
        'task.html': 2,
        'group-pallet.html': 3,
        'ng-sorting.html': 3,
        'ng-sorting-records.html': 3,
        'inventory-map.html': 4,
        'inventory-query.html': 4,
        'inventory.html': 5,
        'stacker-monitor.html': 6,
        'roller-line-monitor.html': 6,
        'visual-equipment-monitor.html': 6,
        'visual-dashboard.html': 6,
        'reports.html': 7,
        'real-time-alarm.html': 8,
        'history-alarm.html': 8,
        'system-alarm.html': 8,
        'user-management.html': 9,
        'role-management.html': 9
    };

    const pageName = pageUrl.split('/').pop();
    const activeIndex = pageMap[pageName];

    if (activeIndex !== undefined && navItems[activeIndex]) {
        navItems[activeIndex].classList.add('active');
    }

    contentFrame.src = pageUrl;

    setTimeout(() => {
        try {
            enhancePageTables(contentFrame.contentDocument);
        } catch (error) {
            console.warn('table enhancement retry skipped', error);
        }
        contentFrame.style.opacity = '1';
    }, 80);
}

window.WMSUtils = {
    formatDateTime: function(date) {
        const value = date || new Date();
        return `${value.getFullYear()}-${String(value.getMonth() + 1).padStart(2, '0')}-${String(value.getDate()).padStart(2, '0')} ${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}:${String(value.getSeconds()).padStart(2, '0')}`;
    },

    showMessage: function(message, type = 'info') {
        console.log(`[${type.toUpperCase()}] ${message}`);
    },

    confirm: function(message, callback) {
        if (window.confirm(message)) {
            callback && callback();
        }
    }
};
