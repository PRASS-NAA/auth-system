import express from "express";
import cors from "cors";
import authRouter from "./routes/auth.routes";


const app = express();


app.use(cors());
app.use(express.json());

app.use("/api/auth", authRouter);

const PORT = process.env.PORT || 9000;
app.listen(PORT, ()=>
{
    console.log(`server is listening on PORT ${PORT}`);
})