// =====================================================
//  EXPRESS + MONGODB BACKEND (UPDATED WITH createdBy)
// =====================================================

const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const jwt = require('jsonwebtoken');
const bodyParser = require('body-parser');
const connectDB = require('./config/db');


// MODELS
const User = require('./models/User');
const Customer = require('./models/Customer');
const CallLog = require('./models/CallLog');

dotenv.config();

const JWT_SECRET = process.env.JWT_SECRET;
const TOKEN_EXPIRE = "24h";

connectDB();

const app = express();
app.use(cors());
app.use(bodyParser.json());

const createToken = (user) => {
    return jwt.sign(
        {
            _id: user._id.toString(),
            email: user.email,
            role: user.role,
        },
        JWT_SECRET,
        { expiresIn: TOKEN_EXPIRE }
    );
};
const authMiddleware = (req, res, next) => {
    const authHeader = req.headers.authorization;

    if (!authHeader)
        return res.status(401).json({ error: "No authorization header" });

    const token = authHeader.replace("Bearer ", "");

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        next();
    } catch (err) {
        console.error("JWT error:", err);
        return res.status(401).json({ error: "Invalid or expired token" });
    }
};
app.post('/api/auth/login', async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password)
            return res.status(400).json({ error: "Email & password required" });

        const user = await User.findOne({ email }).select("+password");

        if (!user || user.password !== password) {
            return res.status(401).json({ error: "Invalid credentials" });
        }

        const token = createToken(user);
        const userObj = user.toObject();

        delete userObj.password;
        userObj._id = user._id.toString();

        res.json({ user: userObj, token });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: "Server error" });
    }
});
app.get('/api/users/me', authMiddleware, async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select("-password");
        if (!user) return res.status(404).json({ error: "User not found" });

        res.json(user);
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});
app.get('/api/users', authMiddleware, async (req, res) => {
    try {
        const users = await User.find({}).select("-password");
        res.json(users);
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});
app.get('/api/customers', authMiddleware, async (req, res) => {
    try {
        const customers = await Customer.find({});
        res.json(customers);
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});
app.get('/api/customers/:id', authMiddleware, async (req, res) => {
    try {
        let customer = null;

        if (req.params.id.match(/^[0-9a-fA-F]{24}$/)) {
            customer = await Customer.findById(req.params.id);
        }

        if (!customer) {
            customer = await Customer.findOne({ id: req.params.id });
        }

        if (!customer)
            return res.status(404).json({ error: "Customer not found" });

        res.json(customer);
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});
app.post('/api/customers', authMiddleware, async (req, res) => {
    try {
        const customer = await Customer.create({
            ...req.body,
            createdBy: req.user.email,   
        });

        res.status(201).json(customer);
    } catch (err) {
        console.error("Customer Create Error:", err);
        res.status(400).json({ error: err.message });
    }
});
app.put('/api/customers/:id', authMiddleware, async (req, res) => {
    try {
        const id = req.params.id;

        const customer = await Customer.findById(id);
        if (!customer) return res.status(404).json({ error: "Customer not found" });

        customer.auditLog.push({
            action: "update",
            userId: req.user.email,
            timestamp: new Date(),
            details: "Customer updated"
        });

        Object.assign(customer, req.body);
console.log("entered update customer");
        await customer.save();

        res.json(customer);

    } catch (err) {
        console.error("Update Error:", err);
        res.status(500).json({ error: "Server error" });
    }
});

app.get('/api/callLogs', authMiddleware, async (req, res) => {
    try {
        const logs = await CallLog.find({}).sort({ date: -1 });
        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});
app.get('/api/callLogs/customer/:customerId', authMiddleware, async (req, res) => {
    try {
        const logs = await CallLog.find({
            customerId: req.params.customerId
        }).sort({ date: -1 });

        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});
app.get('/api/callLogs/user/:userId', authMiddleware, async (req, res) => {
    try {
        const logs = await CallLog.find({
            userId: req.params.userId
        }).sort({ date: -1 });

        res.json(logs);
    } catch (err) {
        res.status(500).json({ error: "Server error" });
    }
});
app.post('/api/callLogs', authMiddleware, async (req, res) => {
    try {
        const log = await CallLog.create({
            ...req.body,
            createdBy: req.user.email  
        });

        res.status(201).json(log);
    } catch (err) {
        console.error("CallLog Create Error:", err);
        res.status(400).json({ error: err.message });
    }
});

const PORT = process.env.PORT ;

app.listen(PORT, () => {
    console.log(`🚀 MongoDB connected running on port ${PORT}  `);
});
