import { FormEvent, useEffect, useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { api, ApiError } from "../api";
import { useSession } from "../SessionContext";

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August",
                "September", "October", "November", "December"];

function numbersBetween(first: number, last: number): number[] {
  const numbers: number[] = [];
  if (first <= last) {
    for (let value = first; value <= last; value++) {
      numbers.push(value);
    }
  } else {
    for (let value = first; value >= last; value--) {
      numbers.push(value);
    }
  }
  return numbers;
}

export default function SignupPage() {
  const { session, setSession } = useSession();
  const navigate = useNavigate();
  const [countries, setCountries] = useState<string[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    document.title = "FashionShop - Signup";
    api.getCountries().then(setCountries);
  }, []);

  async function createAccount(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const fields: Record<string, string> = {};
    form.forEach((value, key) => {
      fields[key] = String(value);
    });
    try {
      const updated = await api.createAccount(fields);
      setSession(updated);
      navigate("/account_created");
    } catch (problem) {
      if (problem instanceof ApiError) {
        setError(problem.message);
      } else {
        setError("Something went wrong, please try again.");
      }
    }
  }

  if (session === null) {
    return null;
  }
  if (session.signup === null) {
    return <Navigate to="/login" replace />;
  }

  return (
    <div className="signup-page">
      <form onSubmit={createAccount}>
        <h2 className="title"><b>ENTER ACCOUNT INFORMATION</b></h2>
        <div className="field">
          <label>Title</label>
          <span className="radio-group">
            <label htmlFor="id_gender1"><input type="radio" name="title" value="Mr" id="id_gender1" /> Mr.</label>
            <label htmlFor="id_gender2"><input type="radio" name="title" value="Mrs" id="id_gender2" /> Mrs.</label>
          </span>
        </div>
        <div className="field">
          <label htmlFor="name">Name *</label>
          <input type="text" id="name" value={session.signup.name} disabled data-qa="name" />
        </div>
        <div className="field">
          <label htmlFor="email">Email *</label>
          <input type="email" id="email" value={session.signup.email} disabled data-qa="email" />
        </div>
        <div className="field">
          <label htmlFor="password">Password *</label>
          <input type="password" id="password" name="password" required data-qa="password" />
        </div>
        <div className="field">
          <label>Date of Birth</label>
          <span className="dob">
            <select id="days" name="days" data-qa="days">
              <option value="">Day</option>
              {numbersBetween(1, 31).map((day) => <option key={day} value={day}>{day}</option>)}
            </select>
            <select id="months" name="months" data-qa="months">
              <option value="">Month</option>
              {MONTHS.map((month, index) => <option key={month} value={index + 1}>{month}</option>)}
            </select>
            <select id="years" name="years" data-qa="years">
              <option value="">Year</option>
              {numbersBetween(2021, 1900).map((year) => <option key={year} value={year}>{year}</option>)}
            </select>
          </span>
        </div>
        <div className="checkbox">
          <label htmlFor="newsletter">
            <input type="checkbox" name="newsletter" id="newsletter" value="1" /> Sign up for our newsletter!
          </label>
        </div>
        <div className="checkbox">
          <label htmlFor="optin">
            <input type="checkbox" name="optin" id="optin" value="1" /> Receive special offers from our partners!
          </label>
        </div>

        <h2 className="title"><b>ADDRESS INFORMATION</b></h2>
        <div className="field"><label htmlFor="first_name">First name *</label>
          <input type="text" id="first_name" name="first_name" required data-qa="first_name" /></div>
        <div className="field"><label htmlFor="last_name">Last name *</label>
          <input type="text" id="last_name" name="last_name" required data-qa="last_name" /></div>
        <div className="field"><label htmlFor="company">Company</label>
          <input type="text" id="company" name="company" data-qa="company" /></div>
        <div className="field"><label htmlFor="address1">Address * (Street address, P.O. Box, Company name, etc.)</label>
          <input type="text" id="address1" name="address1" required data-qa="address" /></div>
        <div className="field"><label htmlFor="address2">Address 2</label>
          <input type="text" id="address2" name="address2" data-qa="address2" /></div>
        <div className="field">
          <label htmlFor="country">Country *</label>
          <select id="country" name="country" data-qa="country">
            {countries.map((country) => <option key={country} value={country}>{country}</option>)}
          </select>
        </div>
        <div className="field"><label htmlFor="state">State *</label>
          <input type="text" id="state" name="state" required data-qa="state" /></div>
        <div className="field"><label htmlFor="city">City *</label>
          <input type="text" id="city" name="city" required data-qa="city" /></div>
        <div className="field"><label htmlFor="zipcode">Zipcode *</label>
          <input type="text" id="zipcode" name="zipcode" required data-qa="zipcode" /></div>
        <div className="field"><label htmlFor="mobile_number">Mobile Number *</label>
          <input type="text" id="mobile_number" name="mobile_number" required data-qa="mobile_number" /></div>
        {error !== "" && <p className="form-error">{error}</p>}
        <button type="submit" className="btn" data-qa="create-account">Create Account</button>
      </form>
    </div>
  );
}
