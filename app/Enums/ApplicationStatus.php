<?php
namespace App\Enums;
enum ApplicationStatus: string { case NEW = 'NEW'; case REVIEWING = 'REVIEWING'; case SHORTLISTED = 'SHORTLISTED'; case REJECTED = 'REJECTED'; case HIRED = 'HIRED'; }
