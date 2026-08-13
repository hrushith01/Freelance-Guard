// backend/models/index.js
const { Sequelize } = require('sequelize');
const config = require('../config/database.js');

const env = process.env.NODE_ENV || 'development';
const dbConfig = config[env];

const sequelize = new Sequelize(
    dbConfig.database,
    dbConfig.username,
    dbConfig.password,
    {
        host: dbConfig.host,
        port: dbConfig.port,
        dialect: dbConfig.dialect,
        logging: dbConfig.logging,
        pool: dbConfig.pool
    }
);

// Import models
const User = require('./User')(sequelize);
const Contract = require('./Contract')(sequelize);
const Milestone = require('./Milestone')(sequelize);
const OtpVerification = require('./OtpVerification')(sequelize);

// Define associations
User.hasMany(Contract, { as: 'clientContracts', foreignKey: 'clientId' });
User.hasMany(Contract, { as: 'freelancerContracts', foreignKey: 'freelancerId' });
Contract.belongsTo(User, { as: 'client', foreignKey: 'clientId' });
Contract.belongsTo(User, { as: 'freelancer', foreignKey: 'freelancerId' });

Contract.hasMany(Milestone, { as: 'milestones', foreignKey: 'contractId', onDelete: 'CASCADE' });
Milestone.belongsTo(Contract, { foreignKey: 'contractId' });

User.hasMany(OtpVerification, { foreignKey: 'userId' });
OtpVerification.belongsTo(User, { foreignKey: 'userId' });

module.exports = {
    sequelize,
    Sequelize,
    User,
    Contract,
    Milestone,
    OtpVerification
};
