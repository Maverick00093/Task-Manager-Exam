// Enhanced Task Management with Animations (No External Dependencies)
class TaskManager {
    constructor() {
        this.init();
    }

    init() {
        this.addAnimations();
        this.addInteractiveElements();
        this.addNotifications();
        this.addKeyboardShortcuts();
    }

    addAnimations() {
        // Stagger animation for task cards
        const taskCards = document.querySelectorAll('.task-card');
        taskCards.forEach((card, index) => {
            card.style.animationDelay = `${index * 0.1}s`;
            card.classList.add('animate-in');
        });

        // Add hover effects for interactive elements
        this.addHoverEffects();
    }

    addHoverEffects() {
        // Enhanced button hover effects
        const buttons = document.querySelectorAll('.btn');
        buttons.forEach(btn => {
            btn.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-3px) scale(1.05)';
            });
            
            btn.addEventListener('mouseleave', function() {
                this.style.transform = 'translateY(0) scale(1)';
            });
        });

        // Card tilt effect
        const cards = document.querySelectorAll('.task-card, .category-item');
        cards.forEach(card => {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;
                const centerX = rect.width / 2;
                const centerY = rect.height / 2;
                const rotateX = (y - centerY) / 10;
                const rotateY = (centerX - x) / 10;

                card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
            });

            card.addEventListener('mouseleave', () => {
                card.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
            });
        });
    }

    addInteractiveElements() {
        // Add ripple effect to buttons
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('btn') || e.target.closest('.btn')) {
                this.createRipple(e);
            }
        });

        // Smooth scroll for navigation
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    }

    createRipple(event) {
        const button = event.target.closest('.btn');
        if (!button) return;

        const ripple = document.createElement('span');
        const rect = button.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        ripple.style.cssText = `
            position: absolute;
            border-radius: 50%;
            transform: scale(0);
            animation: ripple 0.6s linear;
            background-color: rgba(255, 255, 255, 0.5);
            left: ${x}px;
            top: ${y}px;
            width: ${size}px;
            height: ${size}px;
            pointer-events: none;
        `;

        button.style.position = 'relative';
        button.style.overflow = 'hidden';
        button.appendChild(ripple);

        setTimeout(() => ripple.remove(), 600);
    }

    addNotifications() {
        // Enhanced notification system
        this.createNotificationContainer();
    }

    createNotificationContainer() {
        if (document.querySelector('.notification-container')) return;

        const container = document.createElement('div');
        container.className = 'notification-container';
        container.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            pointer-events: none;
        `;
        document.body.appendChild(container);
    }

    showNotification(message, type = 'info', duration = 4000) {
        const container = document.querySelector('.notification-container');
        if (!container) return;

        const notification = document.createElement('div');
        notification.className = `notification notification-${type}`;
        notification.style.cssText = `
            background: rgba(15, 12, 41, 0.95);
            backdrop-filter: blur(20px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 15px;
            padding: 15px 20px;
            margin-bottom: 10px;
            color: white;
            min-width: 300px;
            box-shadow: 0 10px 25px rgba(0, 0, 0, 0.2);
            transform: translateX(400px);
            transition: all 0.4s cubic-bezier(0.175, 0.885, 0.32, 1.275);
            pointer-events: auto;
            border-left: 4px solid ${this.getNotificationColor(type)};
        `;

        notification.innerHTML = `
            <div style="display: flex; align-items: center; justify-content: space-between;">
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" 
                        style="background: none; border: none; color: rgba(255,255,255,0.7); font-size: 18px; cursor: pointer; margin-left: 15px;">&times;</button>
            </div>
        `;

        container.appendChild(notification);

        // Animate in
        requestAnimationFrame(() => {
            notification.style.transform = 'translateX(0)';
        });

        // Auto remove
        setTimeout(() => {
            notification.style.transform = 'translateX(400px)';
            setTimeout(() => notification.remove(), 400);
        }, duration);
    }

    getNotificationColor(type) {
        const colors = {
            success: '#43e97b',
            error: '#fa709a',
            warning: '#ffc107',
            info: '#667eea'
        };
        return colors[type] || colors.info;
    }

    addKeyboardShortcuts() {
        document.addEventListener('keydown', (e) => {
            // Ctrl/Cmd + N for new task
            if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
                e.preventDefault();
                const newTaskBtn = document.querySelector('a[href="/tasks/new"]');
                if (newTaskBtn) newTaskBtn.click();
            }

            // Escape to close modals
            if (e.key === 'Escape') {
                const modals = document.querySelectorAll('.modal.show');
                modals.forEach(modal => {
                    const bsModal = bootstrap.Modal.getInstance(modal);
                    if (bsModal) bsModal.hide();
                });
            }
        });
    }

    // Custom confirmation dialog
    showConfirmDialog(title, message, confirmCallback) {
        const overlay = document.createElement('div');
        overlay.className = 'custom-modal-overlay';
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.8);
            display: flex;
            align-items: center;
            justify-content: center;
            z-index: 10001;
            opacity: 0;
            transition: opacity 0.3s ease;
        `;

        const modal = document.createElement('div');
        modal.className = 'custom-modal';
        modal.style.cssText = `
            background: rgba(15, 12, 41, 0.95);
            backdrop-filter: blur(25px);
            border: 1px solid rgba(255, 255, 255, 0.2);
            border-radius: 20px;
            padding: 2rem;
            max-width: 400px;
            width: 90%;
            text-align: center;
            color: white;
            box-shadow: 0 25px 50px rgba(0, 0, 0, 0.3);
            transform: scale(0.8);
            transition: transform 0.3s ease;
        `;

        modal.innerHTML = `
            <div style="margin-bottom: 1.5rem;">
                <i class="bi bi-exclamation-triangle" style="font-size: 3rem; color: #fa709a; margin-bottom: 1rem;"></i>
                <h4 style="margin-bottom: 0.5rem; background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">${title}</h4>
                <p style="color: rgba(255, 255, 255, 0.8); margin: 0;">${message}</p>
            </div>
            <div style="display: flex; gap: 1rem; justify-content: center;">
                <button class="custom-btn-cancel" style="
                    background: rgba(255, 255, 255, 0.1);
                    border: 1px solid rgba(255, 255, 255, 0.3);
                    color: white;
                    padding: 12px 24px;
                    border-radius: 50px;
                    cursor: pointer;
                    transition: all 0.3s ease;
                ">Cancel</button>
                <button class="custom-btn-confirm" style="
                    background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
                    border: none;
                    color: white;
                    padding: 12px 24px;
                    border-radius: 50px;
                    cursor: pointer;
                    font-weight: 600;
                    transition: all 0.3s ease;
                ">Delete</button>
            </div>
        `;

        overlay.appendChild(modal);
        document.body.appendChild(overlay);

        // Animate in
        requestAnimationFrame(() => {
            overlay.style.opacity = '1';
            modal.style.transform = 'scale(1)';
        });

        // Add hover effects
        const cancelBtn = modal.querySelector('.custom-btn-cancel');
        const confirmBtn = modal.querySelector('.custom-btn-confirm');

        cancelBtn.addEventListener('mouseenter', () => {
            cancelBtn.style.background = 'rgba(255, 255, 255, 0.2)';
            cancelBtn.style.transform = 'translateY(-2px)';
        });

        cancelBtn.addEventListener('mouseleave', () => {
            cancelBtn.style.background = 'rgba(255, 255, 255, 0.1)';
            cancelBtn.style.transform = 'translateY(0)';
        });

        confirmBtn.addEventListener('mouseenter', () => {
            confirmBtn.style.transform = 'translateY(-2px) scale(1.05)';
        });

        confirmBtn.addEventListener('mouseleave', () => {
            confirmBtn.style.transform = 'translateY(0) scale(1)';
        });

        // Handle clicks
        const closeModal = () => {
            overlay.style.opacity = '0';
            modal.style.transform = 'scale(0.8)';
            setTimeout(() => overlay.remove(), 300);
        };

        cancelBtn.addEventListener('click', closeModal);
        overlay.addEventListener('click', (e) => {
            if (e.target === overlay) closeModal();
        });

        confirmBtn.addEventListener('click', () => {
            confirmCallback();
            closeModal();
        });

        // Handle escape key
        const handleEscape = (e) => {
            if (e.key === 'Escape') {
                closeModal();
                document.removeEventListener('keydown', handleEscape);
            }
        };
        document.addEventListener('keydown', handleEscape);
    }
}

// Enhanced task management functions with custom modals
async function deleteTask(taskId) {
    if (!taskManager) {
        // Fallback to native confirm if taskManager not ready
        if (!confirm('Are you sure you want to delete this task?')) return;
    } else {
        // Use custom modal
        return new Promise((resolve) => {
            taskManager.showConfirmDialog(
                'Delete Task?',
                'This action cannot be undone!',
                () => performDeleteTask(taskId)
            );
        });
    }
    
    performDeleteTask(taskId);
}

async function performDeleteTask(taskId) {
    const button = document.querySelector(`[onclick*="deleteTask('${taskId}')"]`);
    if (button) {
        const originalHTML = button.innerHTML;
        button.innerHTML = '<div class="loading"></div>';
        button.disabled = true;
        
        // Restore button after timeout as fallback
        setTimeout(() => {
            button.innerHTML = originalHTML;
            button.disabled = false;
        }, 10000);
    }

    try {
        const response = await fetch(`/tasks/${taskId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();

        if (data.success) {
            // Animate out the task card
            const taskCard = button?.closest('.task-card');
            if (taskCard) {
                taskCard.style.animation = 'slideOut 0.5s ease-out forwards';
                setTimeout(() => location.reload(), 500);
            } else {
                location.reload();
            }
            
            if (taskManager) {
                taskManager.showNotification('Task deleted successfully!', 'success');
            }
        } else {
            if (taskManager) {
                taskManager.showNotification(data.error || 'Failed to delete task', 'error');
            } else {
                alert(data.error || 'Failed to delete task');
            }
        }
    } catch (error) {
        console.error('Delete task error:', error);
        if (taskManager) {
            taskManager.showNotification('Failed to delete task', 'error');
        } else {
            alert('Failed to delete task');
        }
    } finally {
        if (button) {
            button.disabled = false;
            button.innerHTML = '<i class="bi bi-trash me-2"></i>Delete';
        }
    }
}

async function toggleStatus(taskId) {
    const button = document.querySelector(`[onclick*="toggleStatus('${taskId}')"]`);
    const originalHTML = button?.innerHTML;
    
    if (button) {
        button.innerHTML = '<div class="loading"></div>';
        button.disabled = true;
    }

    try {
        const response = await fetch(`/tasks/${taskId}/toggle`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();

        if (data.success) {
            // Animate the status change
            const taskCard = button?.closest('.task-card');
            if (taskCard) {
                taskCard.style.animation = 'pulse 0.6s ease-out';
                setTimeout(() => {
                    taskCard.style.animation = '';
                }, 600);
            }
            
            if (taskManager) {
                taskManager.showNotification(
                    `Task marked as ${data.status}!`, 
                    data.status === 'completed' ? 'success' : 'info'
                );
            }
            
            setTimeout(() => location.reload(), 1000);
        } else {
            if (taskManager) {
                taskManager.showNotification(data.error || 'Failed to update task', 'error');
            } else {
                alert(data.error || 'Failed to update task');
            }
        }
    } catch (error) {
        console.error('Toggle status error:', error);
        if (taskManager) {
            taskManager.showNotification('Failed to update task status', 'error');
        } else {
            alert('Failed to update task status');
        }
    } finally {
        if (button && originalHTML) {
            button.disabled = false;
            button.innerHTML = originalHTML;
        }
    }
}

// Category management functions
async function toggleCategoryStatus(categoryId) {
    try {
        const response = await fetch(`/categories/${categoryId}/toggle`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();

        if (data.success) {
            if (taskManager) {
                taskManager.showNotification(data.message, 'success');
            }
            setTimeout(() => location.reload(), 1000);
        } else {
            if (taskManager) {
                taskManager.showNotification(data.error, 'error');
            } else {
                alert(data.error);
            }
        }
    } catch (error) {
        if (taskManager) {
            taskManager.showNotification('Failed to update category', 'error');
        } else {
            alert('Failed to update category');
        }
    }
}

async function deleteCategory(categoryId) {
    if (!taskManager) {
        if (!confirm('Are you sure you want to delete this category? This will affect all tasks in this category!')) return;
    } else {
        return new Promise((resolve) => {
            taskManager.showConfirmDialog(
                'Delete Category?',
                'This will affect all tasks in this category!',
                () => performDeleteCategory(categoryId)
            );
        });
    }
    
    performDeleteCategory(categoryId);
}

async function performDeleteCategory(categoryId) {
    try {
        const response = await fetch(`/categories/${categoryId}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        });

        const data = await response.json();

        if (data.success) {
            if (taskManager) {
                taskManager.showNotification('Category deleted successfully!', 'success');
            }
            setTimeout(() => location.reload(), 1000);
        } else {
            if (taskManager) {
                taskManager.showNotification(data.error, 'error');
            } else {
                alert(data.error);
            }
        }
    } catch (error) {
        if (taskManager) {
            taskManager.showNotification('Failed to delete category', 'error');
        } else {
            alert('Failed to delete category');
        }
    }
}

// Initialize task manager
let taskManager;
document.addEventListener('DOMContentLoaded', () => {
    taskManager = new TaskManager();
    
    // Add loading states to forms
    document.querySelectorAll('form').forEach(form => {
        form.addEventListener('submit', function() {
            const submitBtn = this.querySelector('button[type="submit"]');
            if (submitBtn) {
                const originalText = submitBtn.innerHTML;
                submitBtn.innerHTML = '<div class="loading me-2"></div>Loading...';
                submitBtn.disabled = true;
                
                // Re-enable after 10 seconds as fallback
                setTimeout(() => {
                    submitBtn.innerHTML = originalText;
                    submitBtn.disabled = false;
                }, 10000);
            }
        });
    });
});

// Add CSS animations
const style = document.createElement('style');
style.textContent = `
    @keyframes ripple {
        to {
            transform: scale(4);
            opacity: 0;
        }
    }
    
    @keyframes slideOut {
        to {
            transform: translateX(-100%);
            opacity: 0;
        }
    }
    
    @keyframes pulse {
        0%, 100% { transform: scale(1); }
        50% { transform: scale(1.05); }
    }
    
    .animate-in {
        animation: slideUp 0.8s ease-out forwards;
    }
    
    .loading {
        display: inline-block;
        width: 16px;
        height: 16px;
        border: 2px solid rgba(255, 255, 255, 0.3);
        border-radius: 50%;
        border-top-color: white;
        animation: spin 1s ease-in-out infinite;
    }
    
    @keyframes spin {
        to { transform: rotate(360deg); }
    }
`;
document.head.appendChild(style);
