function init()
{ 
    g_completionFilter = $("#completion").val(); // any integer between 0 and 100; as in, a percentage (but whole number)
    initTooltips();

    setFrame(1);
}


//
// Chechmarks for dropdown menus!
//
function addCheckmark( elementId )
{
    var str = document.getElementById(elementId).innerHTML;
    str = str.replace( "&nbsp;&nbsp;&nbsp;", "&#10004 ");
    document.getElementById(elementId).innerHTML= str;
}
function removeCheckmark( elementId )
{
    var str = document.getElementById(elementId).innerHTML;
    if (str.substring(0, ("&nbsp;&nbsp;&nbsp;").length) != "&nbsp;&nbsp;&nbsp;")
    {
        str = str.substring( 1, str.length );
        str = "&nbsp;&nbsp;&nbsp;" + str;
    }
    document.getElementById(elementId).innerHTML= str;
}


function setFrame( frame )
{
    g_frame = frame;

    //
    // Update the checkmarks on the "switch frame" pulldown menu
    //
    if (1 == frame)
    {
        addCheckmark( "frame1_label" );
        removeCheckmark( "frame2_label" );
        document.getElementById("goButton").innerHTML = "These defaults are okay by me.<br>Find me some phd programs!";
    }
    else if (2 == frame)
    {
        removeCheckmark( "frame1_label" );
        addCheckmark( "frame2_label" );
        document.getElementById("goButton").innerHTML = "These defaults are okay by me.<br>Eliminate me some phd programs!";
    }
    else
    {
        removeCheckmark( "frame1_label" );
        removeCheckmark( "frame2_label" );
        document.getElementById("goButton").innerHTML = "These defaults are okay by me.<br>To the mattresses!"; // Go!
    }

    //
    // Update the rest of the view/GUI (e.g. labels like "completion"/"Noncompletion" and even the results table)
    //
    updateCompletion();
    updatePostLabels();
    updateTooltips();
    updateResultsSummary();
}

function getCompletionHeading()
{
    return (1 == g_frame) ?
        "Your odds of having a phd within 6 years (or 8 in humanities)" :
        "Your odds of not having a phd within 6 years (or 8 in humanities)";
}

function updateCompletion()
{
    // update table headings
    if (document.getElementById("completionHeading"))
    {
        document.getElementById("completionHeading").innerHTML = getCompletionHeading();
    }

    // update the "completion rates" column in our html table, the table of the results we got from the db
    for (var i = 1;  i < g_data.length-1;  i++)
    {
        completionRate = g_data[i][0];
        nonCompletionRate = (100 - parseInt(completionRate)) + "%";
        var id = "completion" + i;
        document.getElementById(id).innerHTML 
            = (2 == g_frame ? nonCompletionRate : completionRate);
    }

    /*
    // update the completion slider widget
    document.getElementById("completionPreLabel").innerHTML = (2 == g_frame) ? "Noncompletion: " : "Completion: ";
    var rateToDisplay = (2 == g_frame ? 100 - g_completionFilter : g_completionFilter);
    $("#completion").val( rateToDisplay );
    */
}

function refresh()
{
    if ($("#goButtonGroup").is(":visible"))
    {
        $("#allThingsResultsContainer").show(); 
        $("#goButtonGroup").hide();
    }

    updatePostLabels();
    getResults();
}

function getResults()
{
    var field       = $('#field').val();
//    var completion  = g_completionFilter;
    var time        = $('#time').val();
    var health      = $('#health :selected').index();
    var prestige    = 0;

    if ($("#prestige").is(":enabled"))
    {
        var prestige  = $('#prestige :selected').val();
        switch (document.getElementById("prestige").selectedIndex)
        {
            case 0:  prestige = 0;  break;
            case 1:  prestige = 5;  break;
            case 2:  prestige = 10; break;
            case 3:  prestige = 20; break;
            case 4:  prestige = 30; break;
            case 5:  prestige = 50; break;
            default:  prestige = 0;
        }                
    }


    // format these inputs a little
    //field = ("- Field -" != field) ? field : ""; // pass in empty string if it is "- Field -"
    //broadField = ("- Broad Field - " != broadField) ? broadField : ""; // pass in empty string if it is "- Broad Field -"

    $.ajax({
        type: "POST",
        url: "getResults.php",
        data: {ffield:field, ftime:time, fhealth:health, /*fcompletion:completion,*/ fprestige:prestige}
        }).done(function( result )
                {
                    if ("-1" == result)
                    {
                        //
                        // no dice :(
                        //
                        $("#results").html
                        (
                            "<tr><td width=100><img src='img/menAtWork.jpg' height=90 width=90></td>" +
                            "<td class='customFont' width=200>No dice.  Couldn't retrieve it from the database for some reason.  (Check your SQL string and make sure the db is online.)</td>" +
                            "</tr>"
                        );
                    }
                    else
                    {
                        //
                        // yay! got somethin', though be careful, you'd get an error
                        // message here too if, say, getResultsFunction.php doesn't even exist.
                        //
                        var htmlTable = getHTMLTableFromCSV( result ); // data

                        updateResultsSummary();

                        $("#results").html( htmlTable );
                        updateTooltips();
                    }		     
                });
}

// This will parse a delimited string into an array of arrays (i.e. a two-dimensional array)
function CSVToArray( strData )
{
    // regex
    allRows = strData.split('\n');
    
    var arrData = [[]]; // an array to store matches
 
    for (var i = 0;  i < allRows.length-1;  i++)
    {
        arrData.push( [] );

        row = allRows[i].split(', \"');
        for (var j = 0;  j < row.length;  j++)
        {
            var str = row[j];
            str = str.replace( "\"", "" );
            str = str.replace( "\"", "" );
            arrData[i].push( str );
        }
    }

    // Return the parsed data.
    return( arrData );
}

// Parses the results by taking in a CSV string and 
// returning the contents of an HTML table (i.e. an HTML table minus the <html> tag)
//
// input:  s - a string containing data in CSV format returned by getResults.php
// output: an html table that contains the values found in s
function getHTMLTableFromCSV( s )
{
    g_data = [];
    g_data = CSVToArray( s );
    var htmlTable = "";

    if ("-1" == s)
    {
        return (
            "<table><tr>" +
            "<td width=100><img src='img/menAtWork.jpg' height=90 width=90></td>" +
            "<td class='customFont' width=200>No dice.  Couldn't retrieve it from the database for some reason.  (Check your SQL string and make sure the db is online.)</td>" +
            "</tr></table>"
            );
    }

    getResultsSummary( g_data );

    // create the table header
    htmlTable =
        "<table class='table table-striped table-hover'>" +
        "<thead>" +
            "<tr>" +
                "<th id='timeHeading'        width='30px' >Time to degree</th>" +
                "<th id='completionHeading'  width='100px' >" + getCompletionHeading() + "</th>" +
                "<th id='institutionHeading' width='200px'>Institution</th>" +
                "<th id='programHeading'     width='300px'>Program</th>"
            "</tr>" +
        "</thead>" +
        "<tbody>";


    // create the table body
    for (var i = 1;  i < g_data.length-1;  i++)
    {
        htmlTable += "<tr>";

        // time to degree
        var time = g_data[i][1];
        htmlTable += ("<td>" + (new Number(time)).toFixed(1) + " yrs </td>");

        // "completion" rate... depends which frame we are in
        htmlTable += "<td id='completion" + i + "'>";
        var completionRate    = 0;
        var nonCompletionRate = 0;
        completionRate = g_data[i][0];
        nonCompletionRate = (100 - parseInt(completionRate)) + "%";
        htmlTable += (2 == g_frame ? nonCompletionRate : completionRate) + "</td>";

        // institution name
        htmlTable += ("<td>" + g_data[i][2] + "</td>");

        // program name
        htmlTable += ("<td>" + g_data[i][3] + "</td>");

        // prestige rating?
        if (g_data[i][4])
        {
            htmlTable += ("<td>" + g_data[i][4] + "</td>"); 
        }

        htmlTable += "</tr>";
    }
    htmlTable += "</tbody></table>";
    return htmlTable;
}

function getResultsSummary( array )
{
    var howManyFound = array[0][0];
    var outOfHowMany = array[0][1];
    var programType  = array[0][2];

    if (array[0][3])
    {
        programType += (", " + array[0][3]);
    }

    // save this info to global variables so later we can
    // reformat how it is displayed when we change frames
    g_howManyFound = howManyFound;
    g_outOfHowMany = outOfHowMany;
    g_programType  = programType;

    return formatResultsGivenFrame( howManyFound, outOfHowMany, programType );
}

function formatResultsGivenFrame( howManyFound, outOfHowMany, programType )
{
    if (howManyFound < 0 ||
        outOfHowMany < 1)
    {
        return "";
    }


    var txt = ""; 
    
    if (1 == g_frame)
    {
        txt =
            "Found "
            + (howManyFound > 100 ? "100+" : "" + howManyFound)
            + (howManyFound == 1 ? " program" : " programs")
            + " satisfying your constraints out of a total of "
            + outOfHowMany
            + " "
            + programType
            + " phd programs in the United States.";

        if (howManyFound > 100)
        {
            txt += " Showing the first 100 by alphabetical order.";
        }
    }
    else if (2 == g_frame)
    {
        if (howManyFound > 100)
        {
            txt =
                "Couldn't rule out enough programs.  Please narrow your constraints to help eliminate some programs from the total of " 
                + outOfHowMany           
                + " "
                + programType
                + " phd programs in the United States.";

            txt += " For now, showing the first 100 by alphabetical order of those that were not (yet?) ruled out.";
        }
        else
        {
            var eliminated = outOfHowMany - howManyFound;

            // if a lot of programs have been eliminated,
            // then show how many have been eliminated *as a percentage* 
            // instead of some really large number
            var eliminatedPercentage = eliminated / outOfHowMany;
            eliminatedPercentage = Math.round( eliminatedPercentage*100 );
            if (100 == eliminatedPercentage && howManyFound > 0)
            {
                eliminatedPercentage = 99.9; // so we don't say "eliminated 100%" when howManyFound > 0
            }
            if (eliminated > 100)
            {
                txt = "Ruled out " + eliminatedPercentage + "% of a total of " + outOfHowMany + " " + programType;
            }
            else
            {
                txt = "Ruled out " + eliminated + " programs based on your constraints out of a total of " + outOfHowMany + " " + programType;
            }
            txt += " phd programs in the United States.  Showing the remaining " + howManyFound + ".";
        }
    }

    txt += "<br><br>";

    return txt;
}

function updateResultsSummary()
{
    var summary = formatResultsGivenFrame( g_howManyFound, g_outOfHowMany, g_programType );
    $("#resultsSummary").html( summary );
}


function enablePrestigeWidget()
{
    if ("philosophy" == $("#field").val() || 
        "computer sciences" == $("#field").val())
    {
        // enable the prestige filter
        var element = document.getElementById( "prestige" );
        element.disabled = false;
        element.title = "";

        // show the prestige filter if it's hidden
        if ($("#prestige").is(":hidden")) // testing for this to avoid flicker?
        {
            $("#prestigeGroup").show();
        }
    }
    else
    {
        // disable the prestige filter
        var element = document.getElementById( "prestige" );
        element.disabled = true;
        element.title = "This option is available only for philosophy and computer science, at least for now.  Narrow your search results to these fields to enable this filter.";
    }
}

// This function gets called only once: when the user presses the Go button.
// (The "Go" button disappears after that, so since this is an event handler for a button
//  that you can only press once, this event handler only gets called once.  Make sense?)
function go()
{
    refresh();
    enablePrestigeWidget();
}

/*
function updateLegendColors()
{
    var aLegend = document.getElementById("completionLegend");
    var bLegend = document.getElementById("timeLegend");
    var cLegend = document.getElementById("healthLegend");

    if (g_isConservativeFrame)
    {
        var aInterpolator = d3.interpolateHsl('rgb(0,255,0)', 'rgb(255,0,0)'); // from green to red
    }
    else
    {
        var aInterpolator = d3.interpolateHsl('rgb(255,0,0)', 'rgb(0,255,0)'); // from red to green        
    }

    var bInterpolator = d3.interpolateHsl('rgb(0,255,0)', 'rgb(255,0,0)'); // from green to red

    aLegend.style.color = aInterpolator( (g_aSlider.value - g_aSlider.min) / (g_aSlider.max - g_aSlider.min) );
    bLegend.style.color = bInterpolator( (g_bSlider.value - g_bSlider.min) / (g_bSlider.max - g_bSlider.min) );
    switch (g_health.selectedIndex)
    {
        case 0: cLegend.style.color = 'rgb(0,255,0)';  break; // good :)
        case 1: cLegend.style.color = 'rgb(255,0,0)';  break; // bad :(
        default: cLegend.style.color = 'yellow';  break;
    }
}
*/

function updatePostLabels()
{
    //
    // Feedback: display user input back to the user.
    // A.k.a. "What the heck did I pick?!"
    //
    var aNum = document.getElementById("completionPostLabel");
    var bNum = document.getElementById("timePostLabel");

    var time = g_bSlider.value;

    // time to degree (median)
    if (time < 12) // max, so assume user doesn't care about time to degree
    {
        bNum.innerHTML = "No more than " + time + " years median.";
    }
    else
    {
        bNum.innerHTML = "Time is no object, even if my funding runs out (and funding is usually guaranteed for only five years).";
    }
}

function initTooltips()
{
    // time
    g_tooltip['time1'] = "Median, so half take this long or less.  Average might be lower as the distribution might be skewed.  And if the average turns out to be higher, it might be simply because a few people take much longer to graduate than everyone else.";
    g_tooltip['time2'] = "Median, so half take this long or longer.  Average might be higher as the distribution might be skewed.  And if the average turns out to be lower, it might be simply because a few people graduate much faster than everyone else.";

    // copmletion
    g_tooltip['completion1'] = "";
    g_tooltip['completion2'] = "After all, you might take longer or drop out (or transfer, although few people do).";

    g_tooltip['institution1'] = g_tooltip['institution2'] = "Institution name";
    g_tooltip['program1']     = g_tooltip['program2']     = "Program name";

    g_tooltip['go1'] = "Look for programs that satisfy ALL of the above criteria.";
    g_tooltip['go2'] = "Eliminate programs that do not satisfy ANY of the above criteria.";

//    g_tooltip['placement1'] = "Odds that you will get a job afterwards for which you have been trained.\n\n(Background rate: as of May 2013, employment in the U.S. was at 92.4%.)";
//    g_tooltip['placement2'] = "Odds that you will not get a job aftewards for which you have been trained.\n\nBackground rate: as of May 2013, unemployment in the U.S. was at 7.6%.)";
}

function getTooltip( forWhat )
{
    forWhat += g_frame;  // so that 'time', for example, turns into 'time1' or 'time2' depending on frame. 
    return g_tooltip[ forWhat ];
}

function updateTooltips()
{
    var element = document.getElementById('completionHeading');
    if (element)
    {
        element.title = getTooltip('completion');
    }

    element = document.getElementById('timeHeading');
    if (element)
    {
        element.title = getTooltip('time');
    }

    element = document.getElementById('goButton');
    if (element)
    {
        element.title = getTooltip('go');
    }
}

