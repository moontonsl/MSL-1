import React from 'react';
import VoteBallot from '@/Pages/Awards/Voting/VoteBallot.jsx';
import { studentTalentNominees } from '@/Data/awardsVotingData.js';

export default function VoteStudent() {
  return (
    <VoteBallot
      title="Student Talent of the Year"
      headTitle="Student Talent of the Year - MSL Network Awards Voting"
      nominees={studentTalentNominees}
    />
  );
}
