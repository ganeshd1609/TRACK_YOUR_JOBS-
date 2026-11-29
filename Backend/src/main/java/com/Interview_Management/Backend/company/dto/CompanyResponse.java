package com.Interview_Management.Backend.company.dto;

public record CompanyResponse(
        Integer id,
        String companyName,
        String about,
        String websiteUrl,
        String careersUrl,
        String location,
        String industry) {
}
