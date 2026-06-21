const Order = require('../models/Order');
const Product = require('../models/Product');

// @desc    Create new order
exports.addOrderItems = async (req, res) => {
    const { orderItems, shippingAddress, totalPrice } = req.body;

    if (orderItems && orderItems.length === 0) {
        return res.status(400).json({ message: 'No order items' });
    }

    try {
        const order = new Order({
            user: req.user._id,
            orderItems,
            shippingAddress,
            totalPrice
        });

        const createdOrder = await order.save();

        // Reduce stock quantities
        for (const item of orderItems) {
            const product = await Product.findById(item.product);
            product.stockQuantity -= item.quantity;
            await product.save();
        }

        res.status(201).json(createdOrder);
    } catch (error) {
        res.status(500).json({ message: 'Error placing order' });
    }
};

// @desc    Get logged in user orders
exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ user: req.user._id });
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching orders' });
    }
};
// @desc    Get all orders (Admin only)
exports.getAllOrders = async (req, res) => {
    try {
        const orders = await Order.find({}).populate('user', 'id name email');
        res.json(orders);
    } catch (error) {
        res.status(500).json({ message: 'Error fetching all orders' });
    }
};

// @desc    Update order status (Admin only)
exports.updateOrderStatus = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id);
        if (order) {
            order.status = req.body.status; // e.g., 'Shipped', 'Delivered'
            const updatedOrder = await order.save();
            res.json(updatedOrder);
        } else {
            res.status(404).json({ message: 'Order not found' });
        }
    } catch (error) {
        res.status(500).json({ message: 'Error updating order' });
    }
};