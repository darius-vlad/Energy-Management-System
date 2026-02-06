const API_URL = "http://localhost";

export const fetcher = async (path: string) => {
    const token = localStorage.getItem('jwtToken');


    if (!token) {

        throw new Error('Not authorized. No token found.');
    }


    const headers = {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
    };


    const response = await fetch(`${API_URL}${path}`, {
        headers: headers

    });


    if (!response.ok) {
        const errorDetails = await response.json().catch(() => ({}));
        throw new Error(errorDetails.message || 'An error occurred during the fetch.');
    }

    return response.json();
};