
const Token = require("../models/Token");

// Recalculate positions and estimated waiting times
const updateQueuePositions = async (organizationId, serviceId) => {
    const waitingTokens = await Token.find({
        organization: organizationId,
        service: serviceId,
        status: "waiting"
    })
        .sort({ issuedAt: 1 });

    // Get service average time
    const Service = require("../models/Service");

    const service = await Service.findById(serviceId);

    const averageTime = service?.averageServiceTime || 5;

    const updates = waitingTokens.map((token, index) => ({
        updateOne: {
            filter: { _id: token._id },
            update: {
                $set: {
                    queuePosition: index + 1,
                    estimatedWaitTime: index * averageTime
                }
            }
        }
    }));

    if (updates.length > 0) {
        await Token.bulkWrite(updates);
    }
};

// Staff calls the next customer
const callNextCustomer = async (req, res) => {
    try {
        const { organizationId, serviceId } = req.body;

        if (!organizationId || !serviceId) {
            return res.status(400).json({
                success: false,
                message: "Organization ID and Service ID are required."
            });
        }

        const nextToken = await Token.findOneAndUpdate(
            {
                organization: organizationId,
                service: serviceId,
                status: "waiting"
            },
            {
                $set: {
                    status: "called",
                    calledAt: new Date()
                }
            },
            {
                new: true,
                sort: { issuedAt: 1 }
            }
        );

        if (!nextToken) {
            return res.status(404).json({
                success: false,
                message: "No customers are waiting in this queue."
            });
        }

        await updateQueuePositions(organizationId, serviceId);

        return res.status(200).json({
            success: true,
            message: "Next customer called successfully.",
            token: nextToken
        });

    } catch (error) {
        console.error("Call Next Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to call next customer."
        });
    }
};

// Staff starts serving a customer
const startServing = async (req, res) => {
    try {
        const { tokenId } = req.params;

        const token = await Token.findOneAndUpdate(
            {
                _id: tokenId,
                organization: req.user.organization,
                status: "called"
            },
            {
                $set: {
                    status: "serving",
                    startedAt: new Date()
                }
            },
            {
                new: true
            }
        );

        if (!token) {
            return res.status(404).json({
                success: false,
                message: "Called token not found."
            });
        }

        return res.status(200).json({
            success: true,
            message: "Customer service started successfully.",
            token: {
                id: token._id,
                tokenNumber: token.tokenNumber,
                status: token.status,
                startedAt: token.startedAt
            }
        });

    } catch (error) {
        console.error("Start Serving Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to start customer service."
        });
    }
};

// Staff completes customer service
const completeService = async (req, res) => {
    try {
        const { tokenId } = req.params;

        const token = await Token.findOneAndUpdate(
            {
                _id: tokenId,
                organization: req.user.organization,
                status: "serving"
            },
            {
                $set: {
                    status: "completed",
                    completedAt: new Date()
                }
            },
            {
                new: true
            }
        );

        if (!token) {
            return res.status(404).json({
                success: false,
                message: "Serving token not found."
            });
        }

        await updateQueuePositions(
            token.organization,
            token.service
        );

        return res.status(200).json({
            success: true,
            message: "Customer service completed successfully.",
            token: {
                id: token._id,
                tokenNumber: token.tokenNumber,
                status: token.status,
                completedAt: token.completedAt
            }
        });

    } catch (error) {
        console.error("Complete Service Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to complete customer service."
        });
    }
};

const getQueue = async (req, res) => {
    try {
        const { organizationId, serviceId } = req.query;

        if (!organizationId || !serviceId) {
            return res.status(400).json({
                success: false,
                message: "Organization ID and Service ID are required."
            });
        }

        const tokens = await Token.find({
            organization: organizationId,
            service: serviceId,
            status: {
                $in: ["waiting", "called", "serving"]
            }
        })
            .populate("customer", "name email")
            .sort({ issuedAt: 1 });

        return res.status(200).json({
            success: true,
            count: tokens.length,
            queue: tokens
        });

    } catch (error) {
        console.error("Get Queue Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve queue."
        });
    }
};


module.exports = {
    callNextCustomer,
    startServing,
    completeService,
    getQueue
};

