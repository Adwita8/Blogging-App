const express = require('express');
//const router = express.Router();
const User = require('../models/User');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const Post = require('../models/Post');
const router = express.Router({ caseSensitive: true });

const adminLayout = './layouts/admin';
const jwtSecret = process.env.JWT_SECRET;


const authMiddleware = (req, res, next) => {
    const token = req.cookies.token;

    if(!token) {
        return res.status(401).json( {message: 'Unauthorized'});

    }
    try {
        const decoded = jwt.verify(token, jwtSecret);
        req.userId = decoded.userId;
        next();

    }catch(error) {
        res.status(401).json( {message: 'Unauthorized'});
    }
}

router.get('/About', (req, res) => {

    const locals = {
        title: "Bloggers",
        description: "my first blog",
    }
    res.render('about', { locals, layout: adminLayout});
});

router.get('/Contact', (req, res) => {

    const locals = {
        title: "Bloggers",
        description: "my first blog",
    }
    res.render('contact', { locals,
        layout: adminLayout
     });
});




router.post('/admin', async (req, res) => {

    try{

        const {username, password} = req.body;
        
        const user = await User.findOne( { username });

        if(!user){
            return res.status(401).json({message: 'invalid credentials'});

        }
        const isPasswordValid = await bcrypt.compare(password, user.password);

        if(!isPasswordValid) {
            return res.status(401).json( {message: 'Invalid credentials'} );
        }

        const token = jwt.sign({userId: user._id}, jwtSecret);
        res.cookie('token', token, {httpOnly: true});

        res.redirect('/dashboard');
        
 
    }catch(error) {
        console.log(error);
    }
    
});

router.get('/dashboard', authMiddleware, async(req, res) => {

    try{
        const locals= {
            title: 'Dashboard',
            description: 'Simple blog created with Node.js, Express & MongoDB.'
        }

        const data = await Post.find();
        res.render('admin/dashboard', {locals, data, layout: adminLayout});

    }
    catch (error) {
        console.log(error);
    }

    
});

router.get('/add-post', authMiddleware, async(req, res) => {

    try{
        const locals= {
            title: 'Add-post',
            description: 'Simple blog created with Node.js, Express & MongoDB.'
        }

        const data = await Post.find();
        res.render('admin/add-post', {locals, data, layout: adminLayout});

    }
    catch (error) {
        console.log(error);
    }

    
});

router.post('/add-post', authMiddleware, async(req, res) => {

    try{

        try{
            const newPost = new Post ({
                title: req.body.title,
                body: req.body.body
            });
            await Post.create(newPost);
            res.redirect('/dashboard');

        }
        catch(error)
        {
            console.log(error);
        }  
    }
    catch (error) {
        console.log(error);
    }

});

router.put('/edit-post/:id', authMiddleware, async(req, res) => {

    try{
        
        await Post.findByIdAndUpdate(req.params.id, {
            title: req.body.title,
            body: req.body.body,
            UpdatedAt: Date.now()
        })

        res.redirect(`/edit-post/${req.params.id}`);
        
    }
    catch (error) {
        console.log(error);
    }

    
});

router.delete('/delete-post/:id', authMiddleware, async(req, res) => {

    try{
        
        await Post.deleteOne({ _id: req.params.id });
        res.redirect('/dashboard');
    }
    catch (error) {
        console.log(error);
    }

    
});

router.get('/edit-post/:id', authMiddleware, async(req, res) => {

    try{

        const locals= {
            title: 'Edit-post',
            description: 'Simple blog created with Node.js, Express & MongoDB.'
        }
        
        const data = await Post.findOne({_id: req.params.id});

        res.render('admin/edit-post', {
            locals,
            data,
            layout: adminLayout});

    }
    catch (error) {
        console.log(error);
    }

    
});

router.get('/logout', (req, res) => {
    res.clearCookie('token');
    //res.json({message: 'Logout Successful'});
    res.redirect('/');

});


router.post('/register', async (req, res) => {

    try{

        const {username, password} = req.body;
        const hashPassword = await bcrypt.hash(password, 10);

        try{

            const user = await User.create({username, password:hashPassword});
            //res.status(201).json({message: 'User Created', user});
            res.redirect('/admin/login');

        }catch(error){
            if(error.code === 11000)
            {
                res.status(409).json({message: 'User already in use'});
            }
            res.status(500).json({message: 'Internal server error'});

        }

    }catch(error) {
        console.log(error);
    }
    
});

module.exports = router;