import * as React from "react";
import Button from "@mui/material/Button";
import CssBaseline from "@mui/material/CssBaseline";
import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Container from "@mui/material/Container";
import { createTheme, ThemeProvider } from "@mui/material/styles";
import { getAuth } from "firebase/auth";
import {
  getSnackbar,
  setLog,
  setSnackbar,
  setUser,
} from "../store/slices/userReducer";
import { useDispatch, useSelector } from "react-redux";
import { app, db } from "../firebase";
import {
  collection,
  doc,
  getDocs,
  query,
  setDoc,
  updateDoc,
  where,
} from "firebase/firestore";
import { GoogleAuthProvider, linkWithCredential,
  signInWithPopup, getAdditionalUserInfo} from "firebase/auth";
import MySnackbar from "./mySnackbar.jsx";
import "./firebaseui.css"

const theme = createTheme();

export default function SignIn(props) {
  const snackbar = useSelector(getSnackbar);
  const dispatch = useDispatch();

  async function setUserData(id, email) {
    const newUserChats = [];
    const q = query(
      collection(db, "Chats"),
      where("members", "array-contains", email)
    );
    const querySnapshot = await getDocs(q);
    querySnapshot.forEach((doc) => {
      newUserChats.push(doc.id);
    });
    await updateDoc(doc(db, "Users", id), {
      chats: newUserChats,
    });
  }

  const handleSubmit = (event) => {
    event.preventDefault();
    const provider = new GoogleAuthProvider();
  const auth = getAuth(app);
  auth.languageCode = auth.useDeviceLanguage();
  provider.setCustomParameters({
    'login_hint': 'user@example.com'
  });
      signInWithPopup(auth, provider)
  .then(async (result) => {
    // This gives you a Google Access Token. You can use it to access the Google API.
    const credential = GoogleAuthProvider.credentialFromResult(result);
    const token = credential.accessToken;
    const user = result.user;
    const info = await getAdditionalUserInfo(result);
    if(info.isNewUser) {
      await setDoc(doc(db, "Users", user.uid), {
        email: user.email,
        nickname: user.displayName,
        avatar: user.photoURL,
      });
    }
    const uid = user.uid;
    setUserData(uid, user.email);
    dispatch(setUser(user));
    dispatch(setLog(true));
    props.update();
    dispatch(
      setSnackbar({
          show: true,
          message: "Signed in successfully!",
          type: "success",
      })
    );
    props.update();
    
    
    // IdP data available using getAdditionalUserInfo(result)
    // ...

    // const user = userCredential.user;
        

  }).catch((error) => {
    // Handle Errors here.
    const errorCode = error.code;
    const errorMessage = error.message;
    console.log(errorMessage);
    
    // The email of the user's account used.
    const email = error.customData.email;
    // The AuthCredential type that was used.
    const credential = GoogleAuthProvider.credentialFromError(error);
    console.log(credential);
    
    // ...
  });
  };
  React.useEffect(() => {
    document.body.style.backgroundColor = "#2fb5be";
  }, []);
  return (
    <div>
      <Typography variant="h1" style={{ color: "white", textAlign: "center" }}>
        Chatify
      </Typography>
      <ThemeProvider theme={theme}>
        <Container
          component="main"
          style={{
            width: "30%",
            backgroundColor: "white",
            borderRadius: "20px",
            paddingBottom: "40px",
          }}
        >
          <CssBaseline />
          <Box
            sx={{
              marginTop: 8,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
            }}
          >
            <Box
              component="form"
              onSubmit={handleSubmit}
              noValidate
              sx={{ mt: 3 }}
            >
              <Button
                type="submit"
                fullWidth
                variant="contained"
                sx={{ mt: 3, mb: 2 }}
                style={{
                  borderRadius: "20px",
                  backgroundColor: "#2fb5be",
                }}
              >
                <span class="firebaseui-idp-icon-wrapper">
                <img class="firebaseui-idp-icon" alt="" src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" style={{height: "30px", width: "30px"}}/>
                </span>
                <span class="firebaseui-idp-text firebaseui-idp-text-long" style={{fontSize:"20px"}}>Sign in with Google</span>
                <span class="firebaseui-idp-text firebaseui-idp-text-short" style={{fontSize:"20px"}}>Google</span>
              </Button>
            </Box>
          </Box>
        </Container>
      </ThemeProvider>
      {snackbar.show ? (
        <MySnackbar message={snackbar.message} type={snackbar.type} />
      ) : null}
    </div>
  );
}
