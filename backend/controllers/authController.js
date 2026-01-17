const { db } = require('../config/firestore');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

/**
 * Register new patient
 */
const registerPatient = async (req, res) => {
    try {
        const { email, password, name, phone, age, gender } = req.body;

        // Validate input
        if (!email || !password || !name || !phone) {
            return res.status(400).json({ message: 'All fields are required' });
        }

        // Check if user already exists
        const usersRef = db.collection('users');
        const snapshot = await usersRef.where('email', '==', email).get();

        if (!snapshot.empty) {
            return res.status(400).json({ message: 'User already exists with this email' });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // Create user document
        const userDoc = {
            email,
            password: hashedPassword,
            name,
            phone,
            age: age || null,
            gender: gender || null,
            role: 'patient',
            createdAt: new Date().toISOString()
        };

        const docRef = await usersRef.add(userDoc);

        res.status(201).json({
            message: 'Patient registered successfully',
            userId: docRef.id
        });
    } catch (error) {
        console.error('Error registering patient:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Login for all roles (patient, doctor, admin)
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ message: 'Email and password are required' });
        }

        // Find user by email
        const usersRef = db.collection('users');
        const snapshot = await usersRef.where('email', '==', email).get();

        if (snapshot.empty) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        const userDoc = snapshot.docs[0];
        const user = { id: userDoc.id, ...userDoc.data() };

        // Verify password
        const isValidPassword = await bcrypt.compare(password, user.password);

        if (!isValidPassword) {
            return res.status(401).json({ message: 'Invalid credentials' });
        }

        // Generate JWT token
        const token = jwt.sign(
            {
                userId: user.id,
                email: user.email,
                role: user.role,
                name: user.name
            },
            process.env.JWT_SECRET,
            { expiresIn: '24h' }
        );

        // Return user info (without password) and token
        const { password: _, ...userWithoutPassword } = user;

        res.json({
            message: 'Login successful',
            token,
            user: userWithoutPassword
        });
    } catch (error) {
        console.error('Error during login:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

/**
 * Get current user profile
 */
const getProfile = async (req, res) => {
    try {
        const userId = req.user.userId;

        const userDoc = await db.collection('users').doc(userId).get();

        if (!userDoc.exists) {
            return res.status(404).json({ message: 'User not found' });
        }

        const user = { id: userDoc.id, ...userDoc.data() };
        const { password: _, ...userWithoutPassword } = user;

        res.json({ user: userWithoutPassword });
    } catch (error) {
        console.error('Error getting profile:', error);
        res.status(500).json({ message: 'Server error', error: error.message });
    }
};

module.exports = {
    registerPatient,
    login,
    getProfile
};
