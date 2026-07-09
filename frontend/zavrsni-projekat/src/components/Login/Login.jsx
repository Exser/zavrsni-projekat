import { useNavigate } from "react-router";
import "./Login.scss";
import { useState } from "react";
import { setJSON } from "../common";

function Login() {
  const navigate = useNavigate();

  const [passwordVisible, setPasswordVisible] = useState(false);

  function submit(event) {
    event.preventDefault();

    const formData = Object.fromEntries(new FormData(event.target));
    console.log(formData);

    setJSON(
      `http://localhost:3000/api/auth/login`,
      "post",
      JSON.stringify(formData),
    )
      .then((res) => {
        location.reload();
      })
      .catch((err) => {
        console.error(err);
        window.alert('Nevazece ime ili lozinka');
      });
  }

  return (
    <div className="login">
      <div className="login__heading">Login</div>

      <div className="login__form-wrapper">
        <form onSubmit={() => submit(event)} className="login__form">
          <div className="login__form-info">
            <div className="login__form-input--username">
              <label
                className="login__form-input--label"
                htmlFor="login-input--username"
              >
                Username:{" "}
              </label>
              <div className="login__form-input">
                <input
                  required
                  type="text"
                  name="username"
                  id="login-input--username"
                />
              </div>
            </div>

            <div className="login__form-input--password">
              <label
                className="login__form-input--label"
                htmlFor="login-input--password"
              >
                Password:{" "}
              </label>
              <div className="login__form-input">
                <input
                  required
                  type={passwordVisible ? "text" : "password"}
                  name="password"
                  id="login-input--password"
                />
                <i
                  className="fa fa-eye"
                  onClick={() => setPasswordVisible(!passwordVisible)}
                ></i>
              </div>
            </div>
          </div>

          <div className="login__form-input-buttons">
            <div className="login__form-input--submit">
              <button type="submit">Submit</button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

export default Login;
