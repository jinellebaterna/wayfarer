import { useContext } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMutation } from "@tanstack/react-query";
import Card from "../shared/card/card";
import Input from "../shared/input/input";
import Button from "../shared/button/button";
import ErrorModal from "../shared/errorModal/errorModal";
import LoadingSpinner from "../shared/loadingSpinner/loadingSpinner";
import { VALIDATOR_MINLENGTH } from "../../utils/validators";
import { useForm } from "../../hook/form-hook";
import { resetPassword } from "../../api/auth";
import "./auth.css";

const ResetPassword = () => {
  const { token } = useParams();
  const navigate = useNavigate();

  const [formState, inputHandler] = useForm(
    { newPassword: { value: "", isValid: false } },
    false
  );

  const mutation = useMutation({
    mutationFn: resetPassword,
    onSuccess: () => {
      setTimeout(() => navigate("/auth"), 2000);
    },
  });

  const submitHandler = (e) => {
    e.preventDefault();
    mutation.mutate({ token, newPassword: formState.inputs.newPassword.value });
  };

  return (
    <>
      <ErrorModal
        error={mutation.error?.message}
        onClear={() => mutation.reset()}
      />
      <Card className="authentication">
        {mutation.isPending && <LoadingSpinner asOverlay />}
        {mutation.isSuccess ? (
          <div>
            <h2>Password reset!</h2>
            <p>Your password has been updated. Redirecting to login...</p>
          </div>
        ) : (
          <form onSubmit={submitHandler}>
            <div>
              <h2>Reset Password</h2>
              <p>Enter your new password below.</p>
            </div>
            <Input
              element="input"
              id="newPassword"
              type="password"
              label="New Password"
              validators={[VALIDATOR_MINLENGTH(6)]}
              errorText="Password must be at least 6 characters."
              onInput={inputHandler}
            />
            <Button type="submit" disabled={!formState.isValid}>
              RESET PASSWORD
            </Button>
          </form>
        )}
      </Card>
    </>
  );
};

export default ResetPassword;
