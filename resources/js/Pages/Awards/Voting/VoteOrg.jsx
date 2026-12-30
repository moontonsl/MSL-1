import React from 'react';
import VoteBallot from '@/Pages/Awards/Voting/VoteBallot.jsx';
import { orgYearNominees } from '@/Data/awardsVotingData.js';

export default function VoteOrg() {
  return (
    <VoteBallot
      title="Organization of the Year"
      headTitle="Organization of the Year - MSL Network Awards Voting"
      nominees={orgYearNominees}
    />
  );
}
