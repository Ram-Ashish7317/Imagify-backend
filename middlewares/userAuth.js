

import jwt from 'jsonwebtoken';

const userAuth = async (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(400).json({
      message: 'Unauthorized access',
      success: false
    });
  }
  console.log("authheader",authHeader)
  const token = authHeader.split(" ")[1];
  console.log("token:",token)

  try {
    const tokenDecode = jwt.verify(token, process.env.JWT_SECRET);

    if (tokenDecode.id) {
      //req.body.userId=tokenDecode.id
      //req.user = tokenDecode.id; 
      req.user = { id: tokenDecode.id }; 
      //console.log("tokenDecode:",tokenDecode.id)
      next();
      
    } else {
      return res.status(400).json({
        message: 'Not authorized, login again',
        success: false
      });
    }
  } catch (error) {
    return res.status(400).json({
      message: 'Invalid token',
      success: false
    });
  }
};

export default userAuth;
