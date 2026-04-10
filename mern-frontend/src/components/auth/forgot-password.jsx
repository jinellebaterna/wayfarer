import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Link } from "react-router-dom";
import Card from "../shared/card/card";
import Input from "../shared/input/input";
import Button from "../shared/button/button";
import ErrorModal from "../shared/errorModal/errorModal";
import LoadingSpinner from "../shared/loadingSpinner/loadingSpinner";
import { VALIDATOR_EMAIL } from "../../utils/validators";
import { useForm } from "../../hook/form-hook";
import { forgotPassword } from "../../api/auth";
import "./auth.css";

const ForgotPassword = () => {
  const [submitted, setSubmitted] = useState(false);
  const [previewUrl, setPreviewUrl] = useState(null);

  const [formState, inputHandler] = useForm(
    { email: { value: "", isValid: false } },
    false
  );

  const mutation = useMutation({
    mutationFn: forgotPassword,
    onSuccess: (data) => {
      setSubmitted(true);
      if (data.previewUrl) setPreviewUrl(data.previewUrl);
    },
  });

  const submitHandler = (e) => {
    e.preventDefault();
    mutation.mutate({ email: formState.inputs.email.value });
  };

  return (
    <>
      <ErrorModal
        error={mutation.error?.message}
        onClear={() => mutation.reset()}
      />
      <Card className="authentication">
        {mutation.isPending && <LoadingSpinner asOverlay />}
        {!submitted ? (
          <form onSubmit={submitHandler}>
            <div>
              <h2>Forgot Password</h2>
              <p>Enter your email and we'll send you a reset link.</p>
            </div>
            <Input
              element="input"
              id="email"
              type="email"
              label="Email Address"
              validators={[VALIDATOR_EMAIL()]}
              errorText="Please enter a valid email address."
              onInput={inputHandler}
            />
            <Button type="submit" disabled={!formState.isValid}>
              SEND RESET LINK
            </Button>
          </form>
        ) : (
          <div>
            <h2>Check your email</h2>
            <p>If that email is registered, a reset link has been sent.</p>
            {previewUrl && (
              <p style={{ marginTop: "1rem", fontSize: "0.85rem" }}>
                <strong>Dev only — </strong>
                <a href={previewUrl} target="_blank" rel="noreferrer">
                  View email preview
                </a>
              </p>
            )}
          </div>
        )}
        <Link to="/auth" style={{ marginTop: "1rem", display: "inline-block", fontSize: "0.9rem" }}>
          ← Back to login
        </Link>
      </Card>
    </>
  );
};

export default ForgotPassword;
