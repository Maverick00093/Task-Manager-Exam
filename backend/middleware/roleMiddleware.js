// Check if user has required role
const requireRole = (roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.redirect('/auth/login');
        }

        // Convert single role to array
        const requiredRoles = Array.isArray(roles) ? roles : [roles];

        if (!requiredRoles.includes(req.user.role)) {
            return res.status(403).render('layout', {
                title: 'Access Denied',
                body: `
                    <div class="container mt-5">
                        <div class="row justify-content-center">
                            <div class="col-md-6 text-center">
                                <h1 class="display-1">403</h1>
                                <h3>Access Denied</h3>
                                <p>You don't have permission to access this resource.</p>
                                <a href="/tasks" class="btn btn-primary">Go Home</a>
                            </div>
                        </div>
                    </div>
                `,
                user: req.user
            });
        }

        next();
    };
};

// Check if user is admin
const requireAdmin = requireRole(['admin']);

// Check if user is authenticated and owns resource or is admin
const requireOwnershipOrAdmin = (getResourceUserId) => {
    return async (req, res, next) => {
        if (!req.user) {
            return res.redirect('/auth/login');
        }

        // Admin can access everything
        if (req.user.role === 'admin') {
            return next();
        }

        try {
            const resourceUserId = await getResourceUserId(req);
            
            if (resourceUserId && resourceUserId.toString() === req.user._id.toString()) {
                return next();
            }

            return res.status(403).render('layout', {
                title: 'Access Denied',
                body: `
                    <div class="container mt-5">
                        <div class="row justify-content-center">
                            <div class="col-md-6 text-center">
                                <h1 class="display-1">403</h1>
                                <h3>Access Denied</h3>
                                <p>You can only access your own resources.</p>
                                <a href="/tasks" class="btn btn-primary">Go Home</a>
                            </div>
                        </div>
                    </div>
                `,
                user: req.user
            });
        } catch (error) {
            console.error('Ownership check error:', error);
            return res.status(500).render('layout', {
                title: 'Error',
                body: `
                    <div class="container mt-5">
                        <div class="row justify-content-center">
                            <div class="col-md-6 text-center">
                                <h1>Error</h1>
                                <p>Something went wrong while checking permissions.</p>
                                <a href="/tasks" class="btn btn-primary">Go Home</a>
                            </div>
                        </div>
                    </div>
                `,
                user: req.user
            });
        }
    };
};

module.exports = {
    requireRole,
    requireAdmin,
    requireOwnershipOrAdmin
};
