// create a new review or update the review
const mongoose = require("mongoose")
mongoose.set('strictQuery', true);

const connectDatabase = () => {
    mongoose.connect("mongodb+srv://node-shop:1O90Q8pixrsk3HlU@nutrajun.4us8r.mongodb.net/HRMS?retryWrites=true&w=majority&appName=nutrajun", {
        useNewUrlParser: true,
        // useCreateIndex: true,
        useUnifiedTopology: true,
        // useFindAndModify: false
    }).then(() => {
        console.log("Connection is Successful")
    }).catch((err) => console.log(`Somthing wont wrong`))
}

module.exports = connectDatabase