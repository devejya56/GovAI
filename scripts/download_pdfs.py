import os
import requests
import urllib3
from tqdm import tqdm

# Disable SSL warnings for government sites with expired/invalid certs
urllib3.disable_warnings(urllib3.exceptions.InsecureRequestWarning)

PDF_MAPPING = {
    "01_agriculture": {
        "pmkisan_operational_guidelines.pdf": "https://pmkisan.gov.in/Documents/RevisedPM-KISANOperationalGuidelines(English).pdf",
        "pmfby_revised_guidelines_2024.pdf": "https://pmfby.gov.in/pdf/Revised_Operational_Guidelines.pdf",
        "kcc_scheme_guidelines.pdf": "https://agriwelfare.gov.in/sites/default/files/KCC_guidelines.pdf",
        "jal_jeevan_mission_guidelines.pdf": "https://jaljeevanmission.gov.in/sites/default/files/guidelines.pdf",
        "swamitva_yojana_guidelines.pdf": "https://svamitva.nic.in/svamitva/guidelines.pdf"
    },
    "02_healthcare": {
        "ab_pmjay_guidelines_2024.pdf": "https://cdnbbsr.s3waas.gov.in/s3169779d3852b32ce8b1a1724dbf5217d/uploads/2022/05/2022051064.pdf",
        "pmjjby_rules.pdf": "https://jansuraksha.gov.in/Files/PMJJBY/English/Rules.pdf",
        "pmsby_rules.pdf": "https://jansuraksha.gov.in/Files/PMSBY/English/Rules.pdf",
        "apy_subscriber_brochure.pdf": "https://www.npscra.nsdl.co.in/download/APY_Subscriber_Brochure.pdf",
        "jan_aushadhi_product_list.pdf": "https://janaushadhi.gov.in/data/ProductList.pdf"
    },
    "03_housing_financial": {
        "pmay_urban_guidelines.pdf": "https://pmay-urban.gov.in/uploads/guidelines/Operational-Guidelines-of-PMAY-U-2.pdf",
        "pmay_gramin_guidelines.pdf": "https://pmayg.nic.in/netiay/Uploaded/EnglishBook.pdf",
        "pmjdy_scheme_features.pdf": "https://www.pmjdy.gov.in/files/E-Documents/PMJDY_BROCHURE_ENG.pdf",
        "mudra_operational_guidelines.pdf": "https://www.mudra.org.in/Default/DownloadFile/MudraLoan-SalientFeatures-English.pdf",
        "svanidhi_guidelines.pdf": "https://pmsvanidhi.mohua.gov.in/Default/ViewFile/?id=Scheme+Guidelines.pdf&path=MiscFiles",
        "vishwakarma_guidelines.pdf": "https://pmvishwakarma.gov.in/cdn/MiscFiles/eng_v30.0_PM_Vishwakarma_Guidelines_final.pdf"
    },
    "04_women_children_skills": {
        "sukanya_samridhi_rules.pdf": "https://www.nsiindia.gov.in/writereaddata/SchemeRules/SukanyaSamriddhiAccountSchemeRule.pdf",
        "pmmvy_guidelines.pdf": "https://pmmvy.wcd.gov.in/WebsiteContent/assets/pdf/Mission%20Shakti%20Guidelines%202021-22%20to%202025-26.pdf",
        "pmkvy_4_guidelines.pdf": "https://www.msde.gov.in/static/uploads/2024/02/PMKVY-4.0-Guidelines_final-copy.pdf",
        "beti_bachao_guidelines.pdf": "https://missionshakti.wcd.gov.in/public/documents/whatsnew/BBBP_Operational_Manual.pdf"
    },
    "05_social_justice": {
        "divyang_kaushal_guidelines.pdf": "https://cdnbbsr.s3waas.gov.in/s3e58aea67b01fa747687f038dfde066f6/uploads/2024/01/20240129614370681.pdf",
        "pm_janman_guidelines.pdf": "https://adiprasaran.tribal.gov.in/pm-janman/janman_Download/PM-JANMAN-Operational%20Guidelines.pdf",
        "she_mart_guidelines.pdf": "https://wcd.nic.in"
    }
}

BASE_PATH = "documents"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36"
}

def download_file(url, folder, filename):
    filepath = os.path.join(BASE_PATH, folder, filename)
    os.makedirs(os.path.dirname(filepath), exist_ok=True)
    
    # Handle non-direct links or problematic domains
    if "ReadMore" in url or "SchemePDF" in url or not (".pdf" in url or "DownloadFile" in url or "ViewFile" in url):
        print(f"⚠️ [SKIP] {filename}: Link might not be a direct PDF. URLs: {url}")
        # return False # Try anyway with stream

    try:
        response = requests.get(url, headers=HEADERS, stream=True, timeout=30, verify=False)
        response.raise_for_status()
        
        total_size = int(response.headers.get('content-length', 0))
        block_size = 1024
        
        with open(filepath, 'wb') as f, tqdm(
            desc=filename,
            total=total_size,
            unit='iB',
            unit_scale=True,
            unit_divisor=1024,
        ) as bar:
            for data in response.iter_content(block_size):
                f.write(data)
                bar.update(len(data))
        return True
    except Exception as e:
        print(f"❌ [FAIL] {filename}: {str(e)}")
        return False

def main():
    print("Starting PDF Data Collection...")
    log = []
    
    for category, files in PDF_MAPPING.items():
        print(f"\nCategory: {category}")
        for filename, url in files.items():
            success = download_file(url, category, filename)
            status = "Success" if success else "Failed/Manual"
            log.append(f"| {category} | {filename} | {url} | {status} |")
            
    # Write summary README
    with open("documents/README.md", "w", encoding="utf-8") as f:
        f.write("# PDF Data Collection Log\n\n")
        f.write("| Category | Filename | URL | Status |\n")
        f.write("|----------|----------|-----|--------|\n")
        f.write("\n".join(log))
    
    print("\nCollection complete. Summary saved to data/README.md")

if __name__ == "__main__":
    main()
