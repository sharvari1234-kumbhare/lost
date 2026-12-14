"""
Lost & Found Portal - Regression Testing

Application URL:
http://127.0.0.1:5500

Install dependency:
    pip install requests

Run:
    python regression_test.py
"""

import requests
from datetime import datetime
from pathlib import Path


# ============================================================
# CONFIGURATION
# ============================================================

BASE_URL = "http://127.0.0.1:5500"


# ============================================================
# REGRESSION TEST CASES
# ============================================================

TESTS = [
    ("RT-01", "Home Page", "/", 200),
    ("RT-02", "Stylesheet", "/styles.css", 200),
    ("RT-03", "JavaScript", "/app.js", 200),

    # The following are JavaScript hash routes.
    # The server loads index.html for these application sections.
    ("RT-04", "Browse Application", "/", 200),
    ("RT-05", "Report Lost Application", "/", 200),
    ("RT-06", "Report Found Application", "/", 200),
    ("RT-07", "Dashboard Application", "/", 200),
    ("RT-08", "Claims Application", "/", 200),
    ("RT-09", "Notifications Application", "/", 200),
    ("RT-10", "Profile Application", "/", 200),
    ("RT-11", "Admin Application", "/", 200),

    # Invalid resource should return 404
    ("RT-12", "Invalid Resource", "/this-page-does-not-exist.html", 404),
]


# ============================================================
# REGRESSION TEST FUNCTION
# ============================================================

def run_regression_tests():

    results = []

    print("=" * 72)
    print("       LOST & FOUND PORTAL - REGRESSION TESTING")
    print("=" * 72)

    print(f"Base URL : {BASE_URL}")
    print(
        "Started  : "
        + datetime.now().strftime("%d-%m-%Y %H:%M:%S")
    )

    print("-" * 72)

    # --------------------------------------------------------
    # Execute each test
    # --------------------------------------------------------

    for test_id, test_name, path, expected_code in TESTS:

        url = BASE_URL + path

        try:

            response = requests.get(
                url,
                timeout=10
            )

            actual_code = response.status_code

            # Check expected and actual response
            if actual_code == expected_code:
                status = "PASS"
            else:
                status = "FAIL"

            results.append(
                (
                    test_id,
                    test_name,
                    expected_code,
                    actual_code,
                    status
                )
            )

            print(
                f"{test_id:<7}"
                f"{test_name:<30}"
                f"Expected: {expected_code:<3} "
                f"Actual: {actual_code:<3} "
                f"{status}"
            )

        except requests.exceptions.ConnectionError:

            results.append(
                (
                    test_id,
                    test_name,
                    expected_code,
                    "N/A",
                    "ERROR"
                )
            )

            print(
                f"{test_id:<7}"
                f"{test_name:<30}"
                f"Expected: {expected_code:<3} "
                f"Actual: N/A   ERROR"
            )

            print(
                "        ERROR: Could not connect to "
                "127.0.0.1:5500"
            )

            print(
                "        Start VS Code Live Server first."
            )

        except requests.exceptions.Timeout:

            results.append(
                (
                    test_id,
                    test_name,
                    expected_code,
                    "N/A",
                    "ERROR"
                )
            )

            print(
                f"{test_id:<7}"
                f"{test_name:<30}"
                f"Expected: {expected_code:<3} "
                f"Actual: N/A   ERROR"
            )

            print(
                "        ERROR: Request timed out."
            )

        except requests.exceptions.RequestException as error:

            results.append(
                (
                    test_id,
                    test_name,
                    expected_code,
                    "N/A",
                    "ERROR"
                )
            )

            print(
                f"{test_id:<7}"
                f"{test_name:<30}"
                f"Expected: {expected_code:<3} "
                f"Actual: N/A   ERROR"
            )

            print(
                f"        ERROR: {error}"
            )

    # ========================================================
    # SUMMARY
    # ========================================================

    print("-" * 72)

    total = len(results)

    passed = sum(
        1 for result in results
        if result[4] == "PASS"
    )

    failed = sum(
        1 for result in results
        if result[4] == "FAIL"
    )

    errors = sum(
        1 for result in results
        if result[4] == "ERROR"
    )

    print("REGRESSION TEST SUMMARY")
    print("-" * 72)

    print(f"Total Tests : {total}")
    print(f"Passed      : {passed}")
    print(f"Failed      : {failed}")
    print(f"Errors      : {errors}")

    if failed == 0 and errors == 0:
        overall_result = "PASS"
    else:
        overall_result = "FAIL"

    print()
    print(f"Overall Result: {overall_result}")
    print("=" * 72)

    # ========================================================
    # CREATE TEXT REPORT
    # ========================================================

    report_file = Path(
        "regression_test_report.txt"
    )

    with report_file.open(
        "w",
        encoding="utf-8"
    ) as file:

        file.write(
            "LOST & FOUND PORTAL - REGRESSION TEST REPORT\n"
        )

        file.write("=" * 72 + "\n")

        file.write(
            "Application URL: "
            + BASE_URL
            + "\n"
        )

        file.write(
            "Date/Time: "
            + datetime.now().strftime(
                "%d-%m-%Y %H:%M:%S"
            )
            + "\n\n"
        )

        # Table heading
        file.write(
            f"{'Test ID':<10}"
            f"{'Test Case':<32}"
            f"{'Expected':<12}"
            f"{'Actual':<12}"
            f"{'Result':<10}\n"
        )

        file.write("-" * 76 + "\n")

        # Test results
        for test_id, test_name, expected, actual, status in results:

            file.write(
                f"{test_id:<10}"
                f"{test_name:<32}"
                f"{str(expected):<12}"
                f"{str(actual):<12}"
                f"{status:<10}\n"
            )

        # Summary
        file.write("\n")
        file.write("=" * 72 + "\n")
        file.write("REGRESSION TEST SUMMARY\n")
        file.write("=" * 72 + "\n")

        file.write(
            f"Total Tests : {total}\n"
        )

        file.write(
            f"Passed      : {passed}\n"
        )

        file.write(
            f"Failed      : {failed}\n"
        )

        file.write(
            f"Errors      : {errors}\n"
        )

        file.write(
            f"Overall Result: {overall_result}\n"
        )

    # ========================================================
    # REPORT LOCATION
    # ========================================================

    print()
    print(
        "Report saved successfully:"
    )

    print(
        report_file.resolve()
    )

    print("=" * 72)


# ============================================================
# MAIN PROGRAM
# ============================================================

if __name__ == "__main__":
    run_regression_tests()