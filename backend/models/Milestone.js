// backend/models/Milestone.js
const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
    const Milestone = sequelize.define('Milestone', {
        id: {
            type: DataTypes.INTEGER,
            primaryKey: true,
            autoIncrement: true
        },
        contractId: {
            type: DataTypes.INTEGER,
            allowNull: false,
            references: {
                model: 'contracts',
                key: 'id'
            }
        },
        index: {
            type: DataTypes.INTEGER,
            allowNull: false,
            defaultValue: 1
        },
        title: {
            type: DataTypes.STRING(255),
            allowNull: false
        },
        description: {
            type: DataTypes.TEXT,
            allowNull: true
        },
        amount: {
            type: DataTypes.DECIMAL(12, 2),
            allowNull: false,
            defaultValue: 0
        },
        status: {
            type: DataTypes.ENUM(
                'PENDING',
                'SUBMITTED',
                'REVISION_REQUESTED',
                'APPROVED',
                'EXPIRED'
            ),
            allowNull: false,
            defaultValue: 'PENDING'
        },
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
        payoutStatus: {
            type: DataTypes.ENUM('UNPAID', 'PAID'),
            allowNull: false,
            defaultValue: 'UNPAID'
        },
        feedback: {
            type: DataTypes.TEXT,
            allowNull: true
        }
    }, {
        tableName: 'milestones',
        timestamps: true
    });

    return Milestone;
};
