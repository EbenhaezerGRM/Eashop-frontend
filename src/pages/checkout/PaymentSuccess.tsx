import { useNavigate } from "react-router";
import { CheckCircle2 } from "lucide-react";
import { Button } from "../../components/custom";

function PaymentSuccess() {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen items-center justify-center bg-cover bg-center px-6 py-10">
      <div className="mx-auto flex min-h-[60vh] w-[calc(100%-32px)] max-w-md flex-col items-center justify-center py-16 text-center">
        <CheckCircle2
          className="h-20 w-20 text-primary-text"
          strokeWidth={1.5}
        />

        <p className="mt-6 text-base text-primary-text">
          We have received your payment, your goods will be send immediately.
        </p>

        <p className="mt-2 text-xl font-bold text-primary-text">Thank You!</p>

        <Button
          variant="bold"
          className="mt-8 w-full max-w-xs"
          onClick={() => navigate("/", { replace: true })}
        >
          OK
        </Button>
      </div>
    </div>
  );
}

export default PaymentSuccess;
