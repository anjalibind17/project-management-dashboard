const USERS_KEY = "job_portal_users";
const SESSION_KEY = "user";
const TOKEN_KEY = "token";

const wait = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms));

const readUsers = () => {
    try {
        return JSON.parse(localStorage.getItem(USERS_KEY)) || [];
    } catch {
        return [];
    }
};

const writeUsers = (users) => {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
};

const sanitizeUser = (storedUser) => {
    const user = { ...storedUser };
    delete user.password;
    return user;
};

const createToken = (userId) => `local-token-${userId}-${Date.now()}`;

export const signUpAPI = async ({ name, email, password }) => {
    await wait();

    const trimmedName = name?.trim();
    const normalizedEmail = email?.trim().toLowerCase();

    if (!trimmedName || !normalizedEmail || !password) {
        throw new Error("Name, email and password are required");
    }

    if (password.length < 6) {
        throw new Error("Password must be at least 6 characters");
    }

    const users = readUsers();
    const alreadyExists = users.some((user) => user.email === normalizedEmail);

    if (alreadyExists) {
        throw new Error("An account with this email already exists");
    }

    const now = new Date().toISOString();
    const user = {
        id: `user_${Date.now()}`,
        name: trimmedName,
        email: normalizedEmail,
        password,
        image: "",
        createdAt: now,
        updatedAt: now,
    };

    writeUsers([...users, user]);

    const token = createToken(user.id);
    const safeUser = sanitizeUser(user);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));

    return { user: safeUser, token };
};

export const signInAPI = async ({ email, password }) => {
    await wait();

    const normalizedEmail = email?.trim().toLowerCase();
    const user = readUsers().find(
        (storedUser) => storedUser.email === normalizedEmail && storedUser.password === password
    );

    if (!user) {
        throw new Error("Invalid email or password");
    }

    const token = createToken(user.id);
    const safeUser = sanitizeUser(user);
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(SESSION_KEY, JSON.stringify(safeUser));

    return { user: safeUser, token };
};

export const signOutAPI = async () => {
    await wait(100);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(SESSION_KEY);
    localStorage.removeItem("currentWorkspaceId");
    return true;
};
