const express = require('express');
// const router = express.Router();
const Post = require('../models/Post');
const router = express.Router({ caseSensitive: true });

router.get('/', async (req, res) => {

    try {
        const locals = {
            title: "Bloggers",
            description: "my first blog",
        }
        
        let perPage = 10;
        let page = req.query.page || 1;

        // console.log("before Aggregate");

        const data = await Post.aggregate([{$sort: { createdAt: -1 }}])
        .skip(perPage*(page-1))
        .limit(perPage)
        .exec();

        // console.log("After aggregate");

        const count = await Post.countDocuments();
        const nextPage = parseInt(page) + 1;
        const hasNextPage = nextPage <= Math.ceil(count/perPage);

        res.render('index', { locals,
             data,
             current: page,
             nextPage: hasNextPage ? nextPage : null,
             currentRoute: '/'
            });
    }
    catch (error) {
        console.log(error);
    }

});



// async function InsertPostData () {
//     try{
//     const result = await Post.insertMany([
//         {
//             title: "Building a Blog1",
//             body: "this is body 1"
//         },
//         {
//             title: "Building a Blog2",
//             body: "this is body 2"
//         },
//         {
//             title: "Building a Blog3",
//             body: "this is body 3"
//         },
//         {
//             title: "Building a Blog4",
//             body: "this is body 4"
//         }

//     ])

//     console.log(result);
//         console.log("Inserted Successfully!");
// }
// catch(err) {
//     console.error(err);
// }
// }
// InsertPostData();


router.get('/post/:id', async (req, res) => {

    try{
        let slug = req.params.id;

        const data = await Post.findById({ _id: slug });

        const locals = {
        title: data.title,
        description: "my first blog",
        }


        res.render('post', { locals, data, currentRoute: `/post/${slug}` });

    }catch(error) {
        console.log(error);
    }
    
});

router.post('/search', async (req, res) => {

    try{

        const locals = {
        title: "Search",
        description: "my first blog",
        }
         
        let searchTerm = req.body.searchTerm;

        const searchNoSpecialChar = searchTerm.replace(/[^a-zA-Z0-9 ]/g, "");

        const data = await Post.find({
            $or: [
                {title: { $regex: new RegExp(searchNoSpecialChar, 'i')}},
                {body: { $regex: new RegExp(searchNoSpecialChar, 'i')}},
            ]
        })
        
        res.render("search", {
            data,
            locals,
            currentRoute: '/search'
        })

    }catch(error) {
        console.log(error);
    }
    
});

router.get('/admin/login', async (req, res) => {

    try{
        const locals = {
            title: "Admin",
            description: "Simple blog created with Node.js, Express & MongoDB"
        }


        res.render('admin/login', { locals, currentRoute: '/admin/login'});

    }catch(error) {
        console.log(error);
    }
    
});

router.get('/admin/signup', async (req, res) => {

    try{
        const locals = {
            title: "Admin",
            description: "Simple blog created with Node.js, Express & MongoDB"
        }


        res.render('admin/register', { locals, currentRoute: '/admin/signup'});

    }catch(error) {
        console.log(error);
    }
    
});



router.get('/about', (req, res) => {

    const locals = {
        title: "Bloggers",
        description: "my first blog",
    }
    res.render('about', { locals,currentRoute: '/about' });
});

router.get('/contact', (req, res) => {

    const locals = {
        title: "Bloggers",
        description: "my first blog",
    }
    res.render('contact', { locals,
        currentRoute: '/contact'
     });
});



module.exports = router;