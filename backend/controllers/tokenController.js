
const Token = require("../models/Token");
const Service = require("../models/Service");
const Organization = require("../models/Organization");

const {
    generateTokenNumber
} = require("../services/tokenService");

// Customer joins a queue
const createToken = async (req, res) => {
    try {
        const { organizationId, serviceId } = req.body;

        if (!organizationId || !serviceId) {
            return res.status(400).json({
                success: false,
                message: "Organization ID and Service ID are required."
            });
        }

        const organization = await Organization.findOne({
            _id: organizationId,
            isActive: true
        });

        if (!organization) {
            return res.status(404).json({
                success: false,
                message: "Organization not found or inactive."
            });
        }

        const service = await Service.findOne({
            _id: serviceId,
            organization: organizationId,
            isActive: true
        });

        if (!service) {
            return res.status(404).json({
                success: false,
                message: "Service not found or inactive."
            });
        }

        const tokenNumber = await generateTokenNumber(
            organizationId,
            serviceId
        );

        const waitingCount = await Token.countDocuments({
            organization: organizationId,
            service: serviceId,
            status: "waiting"
        });

        const queuePosition = waitingCount + 1;

        const estimatedWaitTime =
            waitingCount * service.averageServiceTime;

        const token = await Token.create({
            tokenNumber,
            customer: req.user._id,
            organization: organizationId,
            service: serviceId,
            queuePosition,
            estimatedWaitTime
        });

        return res.status(201).json({
            success: true,
            message: "Queue token generated successfully.",
            token: {
                id: token._id,
                tokenNumber: token.tokenNumber,
                queuePosition: token.queuePosition,
                estimatedWaitTime: token.estimatedWaitTime,
                status: token.status
            }
        });

    } catch (error) {
        console.error("Create Token Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to generate queue token."
        });
    }
};

// Customer views their own tokens
const getMyTokens = async (req, res) => {
    try {
        const tokens = await Token.find({
            customer: req.user._id
        })
            .populate("organization", "name organizationType address")
            .populate("service", "name averageServiceTime")
            .sort({ issuedAt: -1 });

        return res.status(200).json({
            success: true,
            count: tokens.length,
            tokens
        });

    } catch (error) {
        console.error("Get My Tokens Error:", error);

        return res.status(500).json({
            success: false,
            message: "Unable to retrieve your tokens."
        });
    }
};

module.exports = {
    createToken,
    getMyTokens
};
