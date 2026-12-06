import LogoMark from "@/components/LogoMark";
import { GoogleMark } from "@/components/GoogleMark";
import { Icon } from "@/components/Icon";

type Props = {
  googleBusy: boolean;
  error: string;
  onGoogle: () => void;
  onUsername: () => void;
  onGuest: () => void;
};

/* The boost screen: what a fresh visit meets when the cloud layer is on
   but no session is alive. A soft gate — signing in syncs the journey,
   trying first without an account stays one tap away. */
export function BoostGate({ googleBusy, error, onGoogle, onUsername, onGuest }: Props) {
  return (
    <main className="boost">
      <div className="boost__inner">
        <LogoMark variant="dark" size={96} />
        <p className="boost__word">Nogeonolife</p>
        <h1>Ôn Địa lí 11 bằng<br />một chuyến đi qua thế giới.</h1>
        <div className="boost__actions">
          <button className="boost__google" type="button" onClick={onGoogle} disabled={googleBusy}>
            <GoogleMark size={19} />
            {googleBusy ? "Đang mở Google…" : "Tiếp tục với Google"}
          </button>
          <button className="button button--ghost-light button--full" type="button" onClick={onUsername}>
            <Icon name="lock" size={16} /> Đăng nhập bằng tên tài khoản
          </button>
          {error && <p className="form-error boost__error" role="alert">{error}</p>}
          <button className="boost__guest" type="button" onClick={onGuest}>
            Dùng thử không cần tài khoản <Icon name="arrow-right" size={15} />
          </button>
        </div>
      </div>
    </main>
  );
}
