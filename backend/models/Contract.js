// backend/models/Contract.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Contract = sequelize.define('Contract', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        // Project details
        title: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        scope: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        deliverables: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        deadline: {
            type: DataTypes.DATEONLY,
            allowNull: true
        },
        totalAmount: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            defaultValue: 0
        },
        revisionCount: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 2
        },
        ipOwnership: {
            type: DataTypes.STRING(255),
            allowNull: true,
            defaultValue: 'Client owns IP after full payment'
        },

        // Generated contract
        contractText: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        keyClauses: {
            type: DataTypes.JSON,
            allowNull: true,
            defaultValue: []
        },

        // Client details (stored for contract display)
        clientName: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        clientEmail: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        clientPhone: {
            type: DataTypes.STRING(20),
            allowNull: true
        },

        // Freelancer details
        freelancerName: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        freelancerEmail: {
            type: DataTypes.STRING(255),
            allowNull: true
        },
        freelancerPhone: {
            type: DataTypes.STRING(20),
            allowNull: true
        },

        // Contract status
        status: {
            type: DataTypes.ENUM(
                'DRAFT',
                'SIGNED',
                'LOCKED',
                'SUBMITTED',
                'REVISION_REQUESTED',
                'COMPLETED',
                'EXPIRED'
            ),
            allowNull: false,
            defaultValue: 'DRAFT'
        },

        // Payment handling
        paymentStatus: {
            type: DataTypes.ENUM('NONE', 'LOCKED', 'RELEASED', 'REFUNDED'),
            allowNull: false,
            defaultValue: 'NONE'
        },
        paymentRef: {
            type: DataTypes.STRING(50),
            allowNull: true
        },

        // Consent tracking
        clientAccepted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },
        freelancerAccepted: {
            type: DataTypes.BOOLEAN,
            allowNull: false,
            defaultValue: false
        },

        // Submission tracking
        submissionLink: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        submissionNotes: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        submittedAt: {
            type: DataTypes.DATE,
            allowNull: true
        },
        reviewedAt: {
            type: DataTypes.DATE,
            allowNull: true
        },
        reviewAction: {
            type: DataTypes.STRING(50),
            allowNull: true
        },
        receiptType: {
            type: DataTypes.STRING(50),
            allowNull: true
        },

        // Foreign keys
        clientId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'users',
                key: 'id'
            }
        },
        freelancerId: {
            type: DataTypes.INTEGER,
            allowNull: true,
            references: {
                model: 'users',
                key: 'id'
            }
        }
    }, {
        tableName: 'contracts',
        timestamps: true
    });

    return Contract;
};
