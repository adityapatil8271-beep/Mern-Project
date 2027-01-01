
const success = (data) => {
    return {
        status: 'success',
        data: data
    };
};

const error = (message) => {
    return {
        status: 'error',
        message: message
    };
};

module.exports = {
    success,
    error
};
