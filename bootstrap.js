const express= require('express');
const app= express();
const port= 4000;

//get library boostrap from node_modules
app.use("/bootstrap",express.static(__dirname+"/node_modules/bootstrap/dist"));

// get file & open boostrap.html
app.get('/', (req, res)=>{
    res.sendFile(__dirname + '/public/bootstrap.html');
});

app.listen(port,()=>{
    console.log(` Server is running with: http://localhost:${port}`);
});