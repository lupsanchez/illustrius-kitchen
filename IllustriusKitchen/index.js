const express = require('express');
const app = express();
const session = require('express-session');
const bodyParser = require('body-parser');
const bcrypt = require('bcrypt');
const mysql = require('mysql');
const fetch = require('node-fetch');
const pool = require("./dbPool");

app.use(express.static("public"));
app.set("view engine","ejs");
app.use(express.urlencoded({extended: true}));

const saltRounds = 10;

app.use(session( {
    secret: "secret",
    resave: true,
    saveUninitialized: true
}));


function isAuthenticated(req,res,next) {
  if(!req.session.authenticated) {
    res.redirect('/');
  } else {
    next();
  }
}

app.get('/', (req,res) => {
  let authenticated = !!req.session.user;
  res.render('login',{authenticated:authenticated});
  //res.send('Login form will go here...')
});

app.get('/editRecipe', async function (req,res)
        {
          let recipeId = req.query.editRecipeId;
          let sql = `SELECT * FROM Recipes WHERE recipeId = ?`;
          let rows = await executeSQL(sql,[recipeId]);
          let ingredientSql = `SELECT * FROM RecipeIngredients natural join Units WHERE recipe_id = ?`;
          let directionSql = `SELECT * FROM RecipeDirections WHERE recipe_id = ?`;
          let ingredientRows = await executeSQL(ingredientSql,[recipeId]);
          let directionRows = await executeSQL(directionSql,[recipeId]);
          let unitSql = `SELECT * FROM Units`;
          let unitRows = await executeSQL(unitSql);
          //console.log(ingredientRows);
          //console.log(directionRows);
          res.render('editRecipe', {recipe:rows,ingredients:ingredientRows,directions:directionRows,authenticated:!!req.session.user,id:req.session.user.id,username:req.session.user.username,units:unitRows});
        })

app.post('/updateRecipe', async function(req,res){
  let recipeId = req.body.recipeId;
  console.log("This is a test of the updateButton recipeId: " + recipeId)
  let insertsql = 'UPDATE Recipes SET recipe_cook_time = ?, recipe_category = ?, recipe_description = ? Where recipeId = ?';
  let params = [req.body.cook_time,req.body.category,req.body.description,recipeId];
  let insertrows = await executeSQL(insertsql,params);
  let sql = `SELECT * FROM Recipes WHERE recipeId = ?`;
  let rows = await executeSQL(sql,[recipeId]);
  let ingredientSql = `SELECT * FROM RecipeIngredients natural join Units WHERE recipe_id = ?`;
  let directionSql = `SELECT * FROM RecipeDirections WHERE recipe_id = ?`;
  let ingredientRows = await executeSQL(ingredientSql,[recipeId]);
  let directionRows = await executeSQL(directionSql,[recipeId]);
  let unitSql = `SELECT * FROM Units`;
  let unitRows = await executeSQL(unitSql);
  //console.log(ingredientRows);
  //console.log(directionRows);
  res.render('editRecipe', {recipe:rows,ingredients:ingredientRows,directions:directionRows,authenticated:!!req.session.user,id:req.session.user.id,username:req.session.user.username,units:unitRows,message:"Recipe Updated!"});
  
});

app.post('/updateRecipeIngredient', async function(req,res) {
  let recipeId = req.body.recipeId;
  let ingredientId = req.body.ingredientID;
  let ingredientName = req.body.ingredientName;
  let ingredientQuantity = req.body.ingredientQuantity;
  let ingredientUnit = req.body.ingredientUnit;
  let insertsql = `UPDATE RecipeIngredients SET ingredient_name = ?, quantity = ?, unit_id = ? WHERE recipe_id = ? AND id = ?`;
  let params = [ingredientName,ingredientQuantity,ingredientUnit,recipeId,ingredientId];
  let insertrows = await executeSQL(insertsql,params);
  let sql = `SELECT * FROM Recipes WHERE recipeId = ?`;
  let rows = await executeSQL(sql,[recipeId]);
  let ingredientSql = `SELECT * FROM RecipeIngredients natural join Units WHERE recipe_id = ?`;
  let directionSql = `SELECT * FROM RecipeDirections WHERE recipe_id = ?`;
  let ingredientRows = await executeSQL(ingredientSql,[recipeId]);
  let directionRows = await executeSQL(directionSql,[recipeId]);
  let unitSql = `SELECT * FROM Units`;
  let unitRows = await executeSQL(unitSql);
  //console.log(ingredientRows);
  //console.log(directionRows);
  res.render('editRecipe', {recipe:rows,ingredients:ingredientRows,directions:directionRows,authenticated:!!req.session.user,id:req.session.user.id,username:req.session.user.username,units:unitRows,message:"Recipe Updated!"});
});

app.post('/updateRecipeDirection', async function(req,res) {
  let recipeId = req.body.recipeId;
  let directionId = req.body.directionId;
  let directionText = req.body.direction;
  let insertsql = `UPDATE RecipeDirections SET instruction = ? WHERE recipe_id = ? AND direction_id = ?`;
  let params = [directionText,recipeId,directionId];
  let insertrows = await executeSQL(insertsql,params);
  let sql = `SELECT * FROM Recipes WHERE recipeId = ?`;
  let rows = await executeSQL(sql,[recipeId]);
  let ingredientSql = `SELECT * FROM RecipeIngredients natural join Units WHERE recipe_id = ?`;
  let directionSql = `SELECT * FROM RecipeDirections WHERE recipe_id = ?`;
  let ingredientRows = await executeSQL(ingredientSql,[recipeId]);
  let directionRows = await executeSQL(directionSql,[recipeId]);
  let unitSql = `SELECT * FROM Units`;
  let unitRows = await executeSQL(unitSql);
  //console.log(ingredientRows);
  //console.log(directionRows);
   res.render('editRecipe', {recipe:rows,ingredients:ingredientRows,directions:directionRows,authenticated:!!req.session.user,id:req.session.user.id,username:req.session.user.username,units:unitRows,message:"Recipe Updated!"});
})

app.get('/recipes', async function (req,res) {
  let sql = "SELECT * FROM Recipes";
  let rows = await executeSQL(sql);
  // console.log(rows);
  //console.log(req.session.user.username)
  if(req.session.user)
  {
  res.render('landingPage', {"recipes":rows,username:req.session.user.username,authenticated:!!req.session.user,id:req.session.user.id});
  }
  else {
    res.render('landingPage', {"recipes":rows,username: null,authenticated:!!req.session.user,id: null})
  }
  //res.send('Login form will go here...')
});

app.get('/recipes/:classificationId', (req,res) => {
  const classificationId = req.params.classificationId;

  const sql = 'SELECT * FROM Recipes WHERE classificationId = ?';

pool.query(sql, [classificationId], (err, results) => {
if (err) {
  console.error('Error fetching recipes:', err);
  res.status(500).json({ error: 'Internal server error' });
 }
  res.render('landingPage', {
    recipes: results,
    username: req.session.user ? req.session.user.username : null,
    authenticated: !!req.session.user,
    id: req.session.user ? req.session.user.id : null
  });
});
});

app.get('/recipePage', async function (req,res){
  let recipeId = req.query.recipeID;
  console.log(recipeId);
  let sql = "SELECT * FROM Recipes WHERE recipeId = ?";
  let rows = await executeSQL(sql, [recipeId]);

  let ingredientsSQL = `SELECT 
        ri.ingredient_name,
        ri.quantity,
        u.unit_symbol AS unit
    FROM 
        RecipeIngredients ri
    LEFT JOIN 
        Units u ON ri.unit_id = u.unit_id
    WHERE 
        ri.recipe_id = ?;`;
  let ingredients = await executeSQL(ingredientsSQL, [recipeId]);

  let directionsSQL = "SELECT * FROM RecipeDirections WHERE recipe_id = ? ORDER BY step_number";
  let directions = await executeSQL(directionsSQL, [recipeId]);
  
  res.render('recipePage', {"recipe":rows, "ingredients":ingredients, "directions":directions,authenticated:!!req.session.user});
  //res.send('Login form will go here...')
});

//route to fetch and display recipes created by the currently logged-in user
app.get('/myRecipes', isAuthenticated, async (req, res) => {
    let userId = req.session.user.id;
    let sql = `SELECT * FROM Recipes WHERE creatorID = ?;`;
    let recipes = await executeSQL(sql, [userId]);
    res.render('myRecipes', { authenticated: !!req.session.user, recipes: recipes });
});

app.post('/home', async function(req,res) {
  //this whole section is for testing purposes of the post route
  //test login info username: unique_user1 Password: Str0ngP@ssword!
  //      username: user2024, password: An0th3rP@ss
  //      username: non_typical3 password: Un1queP@ssw0rd
  
  let username= req.body.username;
  let password= req.body.password;
  console.log(username);
  console.log(password);

  let hashedPwd = "";

  let sql = "SELECT * from Users where username = ?";
  let params = [username];
  let rows = await executeSQL(sql, params);
  console.log(rows);

  if(rows.length > 0) {
    hashedPwd = rows[0].password;
  }

  let passwordMatch = await bcrypt.compare(password,hashedPwd);
  console.log("passwordMatch:" + passwordMatch);
  if(passwordMatch)
  {
    req.session.authenticated = true;
    req.session.user = {
      id:rows[0].userID,
      username:rows[0].username
    };
    //res.render('savedRecipes', {username:username});
    console.log("session request1: " + req.session.user.username)
    //test
    let userId = req.session.user.id;
    let sql = `SELECT r.* FROM SavedRecipes sr JOIN Recipes r ON sr.recipeID = r.recipeID WHERE sr.userID = ?;`;
    let recipes = await executeSQL(sql, [userId]);
    res.render('savedRecipes', {username:req.session.user.username,authenticated:!!req.session.user,recipes:recipes,id:req.session.user.id});
    //test
  } else {
    res.render('login', {'loginError': true,authenticated:!!req.session.user});
  }
});

app.get('/logout', isAuthenticated, (req,res) => {
  req.session.destroy();
  res.redirect("/");
});

app.get('/createAccount', (req,res) => {
  res.render('createAccount',{authenticated:!!req.session.user});
});
async function hashPassword(password) {
  try {
    const salt = await bcrypt.genSalt(saltRounds);
    const hashedPassword = await bcrypt.hash(password, salt);
    return hashedPassword;
  } catch(error) {
    console.error('Error hashing password:', error);
    throw error;
  }
}

app.get('/createRecipe', async function(req,res) {
  let sql = "SELECT * FROM RecipeClassification";
  let rows = await executeSQL(sql);
  console.log("rows: "  + rows);
  console.log(req.session.user.id);
  res.render('createRecipe',{classification:rows,authenticated:!!req.session.user,id:req.session.user.id});
});

// to fetch and display recipes bookmarked by user
app.get('/savedRecipes', isAuthenticated, async (req, res) => {
    let userId = req.session.user.id;
    let sql = `SELECT r.* FROM SavedRecipes sr JOIN Recipes r ON sr.recipeID = r.recipeID WHERE sr.userID = ?;`;
    let recipes = await executeSQL(sql, [userId]);
    res.render('savedRecipes', { authenticated: !!req.session.user, recipes: recipes });
});


// app.post('/createRecipe', async function(req,res) {
  
// })

app.post('/createAccount', async function(req,res) {
  //this route works for creating an account, however has yet to implement checking if username exists in database or not
  let username = req.body.createUsername;
  let password = req.body.createPassword;
  try {
    const hashedPassword = await hashPassword(password);

    console.log("Username: " + username);
    console.log("Password: " + hashedPassword);
    let sql = "INSERT INTO Users (username, password) VALUES (?, ?)";
    let params = [username, hashedPassword];
    let rows = await executeSQL(sql, params);
    res.render('createAccount',{authenticated:!!req.session.user});
  } catch (error) {
    console.error('Error:', error);
  }
});

app.post('/createRecipeNext', async function(req,res)
  {
    let recipeName = req.body.recipeName;
    let recipeDescription = req.body.recipeDescription;
    let cooktime = req.body.cooktime;
    let category = req.body.category;
    let randomPictureCheck = req.body.randomPictureCheck;
    let recipeClassification = req.body.classification;
    var result;
    if(randomPictureCheck)
    {
      let url = `https://api.unsplash.com/photos/random/?client_id=lnfNrfeu09icmzGnjlTSOhG0Bwpg0c-zTKOqsgX6hDw&query=${recipeName}`
      let response = await fetch(url);
      let data = await response.json();
      console.log("box checked");
      console.log(data.urls.regular);
      let sql = `Insert into Recipes (recipe_name, recipe_description, recipe_cook_time, recipe_category, creatorID, recipeUrl,classificationId) VALUES (?,?,?,?,?,?,?)`;
      let rows = await executeSQL(sql, [recipeName, recipeDescription, cooktime, category, req.session.user.id, data.urls.regular,recipeClassification]);
      let recipeId = "SELECT LAST_INSERT_ID() as recipeId";
      result = await executeSQL(recipeId);
      console.log(result[0].recipeId);
    } else {
      let recipeImageUrl = req.body.recipeImage;
        console.log("recipeImage: " + recipeImageUrl)
      let sql = `Insert into Recipes (recipe_name, recipe_description, recipe_cook_time, recipe_category, creatorID, recipeUrl,classificationId) VALUES (?,?,?,?,?,?,?)`;
      let rows = await executeSQL(sql, [recipeName, recipeDescription, cooktime, category, req.session.user.id, recipeImageUrl,recipeClassification]);
      let recipeId = "SELECT LAST_INSERT_ID() as recipeId";
      result = await executeSQL(recipeId);
      console.log(result[0].recipeId);
      
    }
    console.log(recipeClassification + "recipeClassification");
    let sql = "SELECT * FROM Units";
    let rows = await executeSQL(sql);
    res.render('recipeNext',{units:rows,authenticated:!!req.session.user,recipeId: result[0].recipeId});
  })

app.post('/addIngredient', async function(req,res) {
  let recipeId = req.body.recipeId;
  let unitSql = "SELECT * FROM Units";
  let unitRows = await executeSQL(unitSql);
  let ingredientName = req.body.ingredient;
  let ingredientAmount = req.body.amount;
  let unitId = req.body.unit;

  let insertSql = `INSERT INTO RecipeIngredients (recipe_id, ingredient_name, quantity, unit_id) VALUES (?,?,?,?)`;
  let insertParams = [recipeId, ingredientName, ingredientAmount, unitId];
  let insertRow = await executeSQL(insertSql, insertParams);
  
  res.render('recipeNext',{units:unitRows,authenticated:!!req.session.user,recipeId: recipeId})
})

app.post('/addDirection', async function(req,res) {
  let recipeId2 = req.body.recipeId2;
  let unitSql = "SELECT * FROM Units";
  let unitRows = await executeSQL(unitSql);
  let stepNumber = req.body.stepNumber;
  let step = req.body.step;

  let insertSql = `INSERT INTO RecipeDirections (recipe_id, step_number, instruction) VALUES (?,?,?)`;
  let insertParams = [recipeId2, stepNumber, step];
  let insertRow = await executeSQL(insertSql, insertParams);

  res.render('recipeNext',{units:unitRows,authenticated:!!req.session.user,recipeId: recipeId2});
});

app.get('/savedRecipes', (req,res) => {
  res.render('savedRecipes',{authenticated:!!req.session.user});
});

//to handle bookmarking
app.post('/bookmarkRecipe', isAuthenticated, async (req, res) => {
    let userId = req.session.user.id;
    let recipeId = req.body.recipeId;
    let sql = `INSERT INTO SavedRecipes (userID, recipeID) VALUES (?, ?)`;
    await executeSQL(sql, [userId, recipeId]);
    res.redirect('/savedRecipes');
});


async function executeSQL(sql, params){
 return new Promise (function (resolve, reject) {
   pool.query(sql, params, function (err, rows, fields) {
   if (err) throw err;
     resolve(rows);
   });
 });
}//executeSQL

app.listen(3000,() => {
  console.log('Server started on port 3000');
})