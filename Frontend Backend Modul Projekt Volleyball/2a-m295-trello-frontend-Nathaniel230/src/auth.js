// Login, Registrierung und Logout. Das JWT-Token liegt im sessionStorage.
const BASE_URL = 'http://localhost:3000/api/v1/users';

const postUser = async (path, email, password) => {
    const res = await fetch(`${BASE_URL}/${path}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
    });

    const data = await res.json();
    if (!res.ok) throw new Error(data.message);
    return data;
};

export const login = async (email, password) => {
    const data = await postUser('login', email, password);
    sessionStorage.setItem('jwt', data.token);
};

export const signup = (email, password) => postUser('signup', email, password);

export const isLoggedIn = () => !!sessionStorage.getItem('jwt');

export const logout = () => {
    sessionStorage.removeItem('jwt');
    window.location.reload();
};
