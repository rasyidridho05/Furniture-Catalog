import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface HeaderProps {
    title: string;
    subtitle: string;
}

const Header = ({ title, subtitle }: HeaderProps) => {
    const { isAuthenticated, user, logout } = useAuth();

    return (
        <>
            <nav className="sticky top-0 z-20 border-b border-black/5 bg-white/70 backdrop-blur-xl">
                <div className="mx-auto flex h-12 max-w-6xl items-center justify-between px-5">
                    <Link to="/" className="text-sm font-semibold tracking-tight">
                        {title}
                    </Link>

                    <div className="flex items-center gap-4 text-sm">
                        {isAuthenticated ? (
                            <>
                                <span className="hidden text-brand-gray sm:inline">
                                    Halo, {user?.name}
                                </span>
                                <Link
                                    to="/admin"
                                    className="rounded-full bg-brand-blue px-4 py-1.5 text-xs font-medium text-white transition hover:bg-brand-blue-hover"
                                >
                                    Dashboard Admin
                                </Link>
                                <button
                                    onClick={logout}
                                    className="text-xs font-medium text-brand-gray transition hover:text-brand-text"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <Link
                                to="/login"
                                className="rounded-full bg-brand-blue px-4 py-1.5 text-xs font-medium text-white transition hover:bg-brand-blue-hover"
                            >
                                Admin Login
                            </Link>
                        )}
                    </div>
                </div>
            </nav>

            <header className="px-5 pb-10 pt-16 text-center sm:pt-24">
                <h1 className="text-5xl font-semibold tracking-tighter sm:text-7xl">{title}</h1>
                <p className="mx-auto mt-4 max-w-xl text-xl text-brand-gray sm:text-2xl">{subtitle}</p>
            </header>
        </>
    )
}

export default Header