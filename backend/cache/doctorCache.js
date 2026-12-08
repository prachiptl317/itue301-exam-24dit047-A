const NodeCache = require("node-cache");

const doctorCache = new NodeCache({
    stdTTL: 60,
    checkperiod: 120
});

module.exports = doctorCache;