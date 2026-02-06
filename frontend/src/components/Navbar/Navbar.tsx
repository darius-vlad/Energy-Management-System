import * as React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LogOut, Settings } from 'lucide-react';
import styles from './Navbar.module.css';

export default function Navbar() {
    const navigate = useNavigate();
    const [isLoggedIn, setIsLoggedIn] = React.useState<boolean>(false);
    const [username, setUsername] = React.useState<string>('');
    const [showDropdown, setShowDropdown] = React.useState(false);

    React.useEffect(() => {
        const token = localStorage.getItem('jwtToken');
        if (token) {
            setIsLoggedIn(true);
            try {
                const payload = JSON.parse(atob(token.split('.')[1]));
                setUsername(payload.sub || 'User');
            } catch (e) {
                setUsername('User');
            }
        } else {
            setIsLoggedIn(false);
        }
    }, [navigate]);

    const handleLogout = () => {
        localStorage.removeItem('jwtToken');
        setIsLoggedIn(false);
        setShowDropdown(false);
        navigate('/login');
    };

    React.useEffect(() => {
        const closeDropdown = () => {
            if (showDropdown) {
                setShowDropdown(false);
            }
        };
        if(showDropdown) {
            document.addEventListener('click', closeDropdown);
        }
        return () => document.removeEventListener('click', closeDropdown);
    }, [showDropdown]);

    return (
        <nav className={styles.navbar}>
            <Link to="/" className={styles.brand}>
                EMS Platform
            </Link>

            <div className={styles.navLinks}>
                {isLoggedIn ? (
                    <div className={styles.userSection}>


                        <div className={styles.avatarContainer} onClick={(e) => e.stopPropagation()}>
                            <div
                                className={styles.avatar}
                                onClick={() => setShowDropdown(!showDropdown)}
                            >
                                {username.charAt(0).toUpperCase()}
                            </div>

                            {showDropdown && (
                                <div className={styles.dropdown}>
                                    <div className={styles.dropdownItem} onClick={() => navigate('/user/dashboard')}>
                                        <Settings size={16} />
                                        My Devices
                                    </div>
                                    <button onClick={handleLogout} className={styles.dropdownItem}>
                                        <LogOut size={16} />
                                        Logout
                                    </button>
                                </div>
                            )}
                        </div>
                    </div>
                ) : (
                    <>
                        <Link to="/login" className={styles.navButton}>
                            Login
                        </Link>
                        <Link to="/signup" className={styles.navButton}>
                            Sign Up
                        </Link>
                    </>
                )}
            </div>
        </nav>
    );
}