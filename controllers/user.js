const User = require('../models/User');

const bcrypt = require("bcryptjs");
const auth = require("../auth");
const { errorHandler } = require("../auth");


const {
  OAuth2Client
} = require("google-auth-library");

const googleClient =
  new OAuth2Client(
    process.env.GOOGLE_CLIENT_ID
  );


// Check if email already exists
module.exports.checkEmailIfNotExist = (req, res) => {

    if (!req.body.email.includes("@")) {
        return res.status(400).send({
            message: "Invalid email format"
        });
    }

    return User.find({ email: req.body.email })
        .then(result => {
            if (result.length > 0) {
                return res.status(409).send({
                    message: "Duplicate email found"
                });
            }

            return res.status(200).send({
                message: "No duplicate email found"
            });
        })
        .catch(err => errorHandler(err, req, res));
};


// User Registration
module.exports.registerUser = (req, res) => {

    if (!req.body.email.includes("@")) {
        return res.status(400).send({
            message: "Invalid email format"
        });
    }

    return User.find({ email: req.body.email })
        .then(result => {

            if (result.length > 0) {
                return res.status(409).send({
                    message: "Duplicate email found"
                });
            }

            const newUser = new User({
                fullName: req.body.fullName,
                email: req.body.email,
                password: bcrypt.hashSync(req.body.password, 10),
                isAdmin: false
            });

            return newUser.save()
                .then(result => res.status(201).send(result))
                .catch(err => errorHandler(err, req, res));

        })
        .catch(err => errorHandler(err, req, res));
};


// User Login
module.exports.loginUser = (req, res) => {

    if (!req.body.email.includes("@")) {
        return res.status(400).send({
            message: "Invalid email format"
        });
    }

    return User.findOne({ email: req.body.email })
        .then(result => {

            if (result == null) {
                return res.status(404).send({
                    message: "Email not found"
                });
            }

            const isPasswordCorrect = bcrypt.compareSync(
                req.body.password,
                result.password
            );

            if (isPasswordCorrect) {
                return res.send({
                    access: auth.createAccessToken(result)
                });
            }

            return res.status(401).send({
                message: "Incorrect password"
            });
        })
        .catch(err => errorHandler(err, req, res));
};


// Get User Profile
module.exports.getProfile = (req, res) => {

    return User.findById(req.user.id)
        .then(result => res.status(200).send(result))
        .catch(err => {
            console.log(err);

            return res.status(500).send({
                message: "Error retrieving profile"
            });
        });
};


// Google Login
module.exports.googleLogin = async (req, res) => {

    try {

        const { credential } = req.body;

        if (!credential) {
            return res.status(400).send({
                message: "Google credential is required"
            });
        }


        // Verify Google ID token
        const ticket = await googleClient.verifyIdToken({
            idToken: credential,
            audience: process.env.GOOGLE_CLIENT_ID
        });


        const payload = ticket.getPayload();

        const {
            email,
            name,
            sub,
            email_verified
        } = payload;


        // Make sure Google verified the email
        if (!email_verified) {
            return res.status(401).send({
                message: "Google email is not verified"
            });
        }


        console.log("Google User:", {
            email,
            name,
            googleId: sub
        });


        // Check if user already exists
        let user = await User.findOne({
            email: email
        });


        // Create account if user doesn't exist
        if (!user) {

            user = new User({
                fullName: name,
                email: email,

                // Temporary password because your
                // current User model may require one.
                password: bcrypt.hashSync(
                    Math.random().toString(36),
                    10
                ),

                isAdmin: false
            });

            await user.save();
        }


        // Create your application's JWT
        const token =
            auth.createAccessToken(user);


        return res.status(200).send({
            access: token
        });

    } catch (error) {

        console.error(
            "GOOGLE LOGIN ERROR:",
            error
        );

        return res.status(401).send({
            message: "Invalid Google login"
        });

    }

};