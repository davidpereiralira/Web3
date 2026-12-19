import { useEffect, useState } from "react";
import { useConfig } from "wagmi";
import {readContract } from "@wagmi/core";
import ABI from "./ABI.json";

type Voting = {
  option1: string;
  option2: string;
  votes1: number;
  votes2: number;
  maxDate: number;
}

export default function Vote () {

  const CONTRACT_ADDRESS = "0x0498B7c793D7432Cd9dB27fb02fc9cfdBAfA1Fd3";

  const config = useConfig();

  const [ message, setMessage ] = useState<string>("");
  const [ voting, setVoting ] = useState<Voting>({maxDate: 0, option1: "", option2: "", votes1: 0, votes2: 0});

  useEffect(() => {
    readContract(config, {
      address: CONTRACT_ADDRESS,
      abi: ABI,
      chainId: config.chains[0].id,
      functionName: "getCurrentVoting",
      args: []
    })
    .then((result) => {
      console.log("Current Voting:", result);
      const Voting = result as Voting;
      setVoting(Voting);
    })
    .catch(err => {
      console.error(err);
      setMessage(err.message);
    });
  }, [])

   return (
    <div className='container px-4 py-5'>
      
      <div className='row flex-lg-row-reverse align-items-center g-5 py-5'>
        <div className='col-6'>
          
        </div>
        <div className='col-6'>
          
        </div>
      </div>
      <div className= 'row align-items-center'>
        <p className='message'>{message}</p>
      </div>
    </div>
  )
}