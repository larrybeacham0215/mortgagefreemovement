(function(){
 if(window.__mfmChat)return; window.__mfmChat=true;
 var VERSION="5";
 var AVATAR="data:image/webp;base64,UklGRpQeAABXRUJQVlA4IIgeAABQigCdASrwAPAAPm0uk0YkIqGhK/RtcIANiWUAyUqD2v9mPgdJjyr5wgTu5H+vU//cOnZ6qedZ09WVR6afT+Gfal2XO3ngO5O90L3nESzwlnH8nsqbM5Oba0zeehE9JTf/laUjJFPESGmaVNBUfRdBU7J8g/+TmYLe3CnxpyvodVxSUdI8QSGGjAaOAlZ8YoflvFbUrxgeBNQkuSXrmK5d4KJRDu1qi3Dpfo/+6VomNbM0ghkzo5VUF4lFwXBr0UIO+Zyf3hOofmU+W0AAvqNKy4lIFK8cKXLOkjwz42TVe1bS9lWTnVG5+1kUd2n7ufJumqG85zUJTeV+bOCGAaZO5um/VF9STAvkQDgAznfOU28ZlSCLlTRnn6JK67padwTS+KZ277Aw+k/q62+pai8igbByy7HDn/RuR2rGaryTQf74kdAEjcOVm8nSnOg8OYsqtwkOSe3adMpI9W72CqSTlDWyoQ3S8mrCMMldj7SBBe4njk3XIRwVvMGA5+lamXN/ganYZFOLDNfWrOIrNhp18B0qFqib35FyZZuxMNzjpYuJS56sFjGy9kKVSTB2JtHWvRgn7byK2TvusYomBVO5Wx4K6iXgMS9eHQI7mx23lQM1vPjBYAC6cP75khapU0HHWny00wbPh8I3cZ83jm6fCqxkte9P27O5RKn+Jw508KOydSpgrzr9GtEAuVeO6acSk+RnUcyp5yv73r1+vCuNoSWrRLFsmsq7+42qO94OL2oZJxv/brnjVoyeVsMA9d5h/25XjBP5OzyaF/sDoPik9SdMFY14pUrmbX3fFio3zqgSAc0CkSQp9u4YIjkErqfOuw4eSyI8ukI3XIdOyiZ0YFM6oUU2tqBs3rrQosYc9lKcCaXG1en3O2v/zF92CApXHkp1nwvZUgoOzmSrVl3grMnaksstotlyOIIQ96140QOI4KxHxsh0DdzEdCrgUuI2aLhS50Ua5xVB4c084MvvuN7PF8KJDWx2eJNxJwgvEkkXB4gsVWi+/oKO8KrqvkAscnIxlQSgq+SsraeHjAX4SkdvrPuBml58Wdp/yDIQNZcyT3ycewROe8d7u8+Jmz+aJZ8nIOlnbOrktDch4/UswFsNgZj8AKyqIP1GrtyJka5zRVcPnxuToTzeQ6UkKmBsMa1iaIvQGWwkfdqMR5JebKK5oMOLDNMDg9M91PFtxN5fuixbkz5XK5mSv3FxDma7h5XDXEShGHt1cqEbYRZ2snLJ9X2fTIcS/gTutNlS8nlQqZKUU86wZJOxs3NcdgAdQYf19MUr8IodYBuzoVrH5Assgvxa2sgKFE4xdQoh3fKgl6pNmzINN3irNughPZtiagfStMq8UmlUWmVkPAW4/YmdhRqekYAtiWle/wQc+ckV++dbPgLiyLx22ppSiB2UPK3iX3JwJRCi/uyjFDMfhr8VpzgRPmFXBPg3V7H3mEn5AGjnHUFnGTbPISB/WPnTKq66Jks9HK91AAD++uTt244oGoCcUntxAEnxON0flpeSN9ZWXLaVQ7c+p9aXhyeWCqp9CwYBv/V6JAvtpg0kFcaLj9tz3c8/yNrxmQc4fCcmrxTCduH+xc+xstl+yIGWa+EYtPQ/p2ywDpTpxFaIbtNq1vX0R2p9fQscd2+XBXFTTzrjfO2mnJ/19pArNSTdA8td/J0EDWQcpRoC3ExAOTv5jwhsdKyg1wooqtEzyy+vUfkDNS8f+7EOEAlYWqyRlGeBYCP9V/KDUSgpsbyi6rWyiKObWh8qoERRBdXN7ejzMFWN57N31Fx/ROHvTRSAwlg/Jfm5fNhHhyAwDQB+JdFwVPI3SpdTQEap7SjJctNnBByRK+aUwDVQb1KbZuFLvm6Bug/3BYTO3ag9iXD6q1y609XPzVc5fsy5MWQcE0xM0NIT97rZMapzJLT2sFowC3ZPbK2LzBma46NELPn775d7yTFH1uVt3ZOYfuPnUHD9P61F4MgQQUkOIV/TO/IVYB99fDGSejcfRlxOWcbDCza/MOwoCPaCuVVmz6AQak/ycyBnazuEFQN9V78VjhXHxPowErZlOHuz1Gzgdm4Tb33n0RqBnhJUl/CcNuNlZQgIiP69XI2rJP4vs23jlwxdLX6EyfGTBpn+J4CsLf4kNrkA0tHAz4pIXsVm7nJ+btkEq6bJQjlQFO4XmjNDhhqPLF1JmUCTNndCl83sCvXYCsOov77Tq4eHM/9sjeHWQu8zq8CndOWtKJ/A6IYcmC55rSOTldPjhs9vnYgRLmnxbMs7i1+I4o0OT3t45bL08O9nkXZwpGJdfAB1Ib2JjYE5f7ts61sIIG6gQ2IqGbiqjqVc8piWthvQ2Lkoh+EsNMmMQ0mZ4dq51/7wNL7u7DGxhbk3okei7WD+wn2D07TC91B9rW2+ShE8hNYR9xWdsHttutn8uCfuCW5MZjzgBTPcHia+gYoQpq+q9ZyMNr03QdM8dkaoLq1rIDCi5EdypsN76E4m2jBnUDuxLNwCColxac3aNdb6kMReo1GOZxvkn13e8eHxe3NlL+11amCi6wkXpJb/gh3tyv1lZwc3jBIhJWSGa7AFBsamgAI9ZqJ3m3fCWTinK5UYL/JwWptURltsffU24gD++7zy8zhu/hT9W7ywKezqxH/H495OcvBublBHelgjFFkCT1DoIj1GIuTXDbWtb0Po+ZILMGx1RXYUdTsCLenmT7OxUYPIWftcddCqdv3bPWD9cdKp8pGwJIMne1wN67tVGA8rAvHk+eO16+DVsFFMQN76FLGtSOG20TVPQHDAczgr5mtsK+8qbrWv7DG96vNiaanyevx0JE4/Vwa+SR+rwPjomaY87TyPbhKi9UvSHZeJAwpnNeNCLNL9yneyEm+2N6pXtknxdCXe4O737GKRgGImLluPswJhlBYcaz2w3IwsDGj+jAx2CzYi5juRGHxVGCsE358bo8tbuZQTaNoxmI3iDOIZTMe5yeLRrBSiKpiP4eCaKbJcMoZOzWlF4+PMWsl4Ff2S1OK2TpP36qZtHi2zrw6ipEYpx5AYrryXY0ydVxBysbhnKdSQZONA229oRSkMoTdelC+LC7lwDSTbhsy6PWoShfzlG0w+y98G2Efy/JpJb/wLbQqQKwquwkTNBSJ1wablTzXWzDMv9PVMJ+BStKw6KWD0zlfe6LPgYi1FC+lc0bkK5oZf2499p4hxZ4Y0n8fMisULYi9HN7XAr1eAezRwjknZ08XKNgfQRJtfOk4qDIZb0pQL7DC1yfTI1TeATffaYqoWoU6sYe4/FeWQLZB9oW7LezCci8OYZ7aXBIB5bYFS5SL7rdQ/FwHTOV1BhDC73+1Ii51IzJPaO9Ua1sMNljM3IAOCTM3cf1DlQbBjmDEXlTncmfRxQ6/W3KikKp78C9yqz5vL8zXfwzVa/c3L5vpcKmLA8mHoaZO7g9M499zOK2ShbhGoa/SyYBMDxgO+0R1h/sjpmWEsWpRrvDNG4uhCLKbkiPqK2XtJXiJk0sSnAkoDZP/jL7IMKz3ec8rKU+kbriors9yV8UzGUe/JvyKbcJOKjBtl0o4j/jIYfHp9FTK7gWpncRM57vnePPDRlUj2eMayfpMA3zuU9pLSyopuJVvPQ6ULypTw5UAL7ocRNe0EMhzmdTauL1BvVCLi9BrLbcA+JReVbX0IVKVsrH3D28EDyR34IK3MFRecfHk7YF0Pn9WxLv8EbzqaweIIC7DONUeskDNnXN5b+beUdEcFCQUiRV8PUZ+QnMkWVU5k3WqvmLc+qZ7upUyoEWou0BTWbDlsP1euUhKW12oe61YULUUbZEQaEmc/78FezGzIZ6fHjpuzKH8ZttkvFD5IyfvZOyWvkUosUankcJbcxB33fOoCAw3cJbPXBnU91I8bvEf7DgwwdHOacbSpwlbtTfnE2zcr9cIMaLrggXOOXOa9F9Tj4Nb/GaQIjxlxCBZ/Da2kyIcXuftKsWnTSsJoH6t9HVhxXsmLoPt9QxurMoDCIJU0fRGDlnftvODVCdRGXJWBze8/OU5k4Y/R3v6o62DNO9bUQdx2t5ofmRcSGABUiYxRx9br2fYEk6ea2GalA1o9kw3UsVj6Jy1a1LOBJtQEoHzGjaAkvyrWFaeH7lkM4kgXtJbvFptQ3fFy4gEDaxl4FR+gGjn5mXr+sTqHee8mavJROLeNeLSBaFQDDSzVlKhP5kQtJKC5fs4q6sNkMQjbQKRPxPdnIy4iHIqyGLaBsDShq0dcyarvVr9Cz7piH7DtkoodNbjhCeD6ufo5gk7pQwYOaiuRJVYN0j90/ktgrRZB+u1ah8wSH3SBRU3hmgrNWOR0Al67mZ84Q3UNtbzMVPdE/wXhLD8eHXarCiJKhV/XgxJtDCuF/QIf5NwjELDnFWJAp17pxnAllkvV7Wiei5RIIr4U4VdTWKaCq6Z0OhXlIV5C3+93L8wtNZNXe8w4j76jNDgXNxh78966ThMnVIXW8B2UVWd4/Sz6qVTWgJ2Vu8XVGLqRmE/fTIoBXid0qzeGkeistx9W2tnfXNXK8/ntW/p6RC9VsP+pWDJuJ44/1e5oK0883eYr9E1seH9fGqaW+nDZGhmlnG7P8I2Y8MvcA/6cngXPW8Iz/TWrSfeQ1VxzuGMhFfrzq+RTU25wZQ/P4Say4Tw5xDoWVgDHBIP4o0UYnZlf/7rIV7YqwcKqRlchl4c2Bn1EO3e7QIKhPK0uuuRoBq8y64IOzSZxT8KLl7nHEXSimz/MI+aFyo0apq1ynygTvJBpA14f+XHh35RjOmx1rXHD0XbfH+2PnkQrnRzBARyIqfftDHLS5XZ6CymubTBhGe6IqztJUyVPxEsmZkNi9/QtUICAKNTxa/i9U7fJ3ehlSWXIVkrXngPrOQEVkHdGNtBD8/l9dTL06RQHcuenxjF9KDrhCTYP/Ekvh2wr/x+85/16WO9BpyQV4+DfCqCDsLj1T4qIq4i4AAOmPsnC30Zal6PPGFhNgbTGV0SQB/6Zm1hCQhdSTcaY+fFMXdjFw9aCPOeDcA+EalaIB8Y3rHfnnYiZZXfwH45k5+Gm3fqTUXyoNVg2dC+CdT9eTxDfknbx1RsrhT37zyBn0hDtQycKgah7dLhtsdivIvL3SBgpJwVyijpr3zqyBS76P7bHxc9wZj0uluXt1QLjdcbn9ASKoewQt7TDN02v2kQ4kw2EK5xcyJVPHBIDDDD70kzbk8Mk9VwgxyMAP0X2HYA4o//+LCad33S+e2e51RiI1WoHwY1mVhVWjmAQQJf6TAFlCcE55KvsGMisK0y176UHXTC5H0SUOXytZgTN+IuZbvYmJZ38cTJwhPDfPNGx3RklGni7vldXhmM/X9DaoNlXOgTfSerk9liSdoWw2z44qBx5oITrhnjzrbuWYm5smgnmECuu539/5YhimRgN6uf5Bs7c/5fDovIvsC1yYn8F0yDjibLmrEnPcBNHLed+EPLLLVd1ceEsketv3N53VoMf+5Yt4kC17qelIPMjwgeXRxbDRgsStNcoZepP9bLqqmsKWH3nBBOliw9tDxDS98wqlfOTIJssTVpHhgqfAQKR8aM+QbujwoJ6FLUFpEpgrqSZYGLEMM+9ejE8SthHNrk7Rt4cGvTxBt9YrIFiccGEaHxUVHntbjnR6tot3mVKGXNZhkMDTp9XoExW4rcZ6aHldXjeZEw1+XoEkHKtXTLGM5GVY2uaRTGxHUaNu8bX2zTfIvfrB/t7mKW194zDftMQdfQXF2I0LvNja6nO4qhPGfvk8qJuDQxc0ZwXCfZ1iLaSfki8YrHm6ZBLdpYwK+/T5K6COxnTq27srGqA/W3By0bCnyLb0Srp0DdzqR/3uTux8vh+WOe+pLAZaodn1qqMOnN+vpNthWGWN4yZnU6XpbOnWNNU2HcumJ0uA0Yi0PSrNm2lT3M9m43SDhkk8MRXXTxZGRyvndmJKQABvC9HcoOpKAsdR5DVMU/X66nd04KiaVckhzOh3PHlfuSPuoikLrxcTGkGZOICSssSZJhlkoHRmJ9nwNkj1w6bSAEM5NPU0/qIvfVxesd1UkSG4D1uCa5obBPrEpieWGha3+OjnOCJrsxI1yfIjzIeLqcLD3eICjzNCH4E9TTGdvAYFC3vS/NzYIm3N1vioEoh8XKpZK3fPPaQLgrDcMmCnFIc9YBrJnlPT1tykOzswCZoNLeMw/Y80IDKKHonppioZHua/JmolZbq83hRbFIA+h38+6BX1zXjHqnbUG6cbR2e/coTll6AQiixUS1WSxSeXsxV1zaUC+PYKdwi0j7EYha6C7HGzE+ejtAsTn6dSy4bWDemGiec4pnl7SZc+JxKmS/kBM/HQdzPXQdKBWpSaQYYv4JjZswefSwEcxJ5cw0XLwD+sxLWaYQVBRsvTfQNWg6kvraMrFJN41/lVWuL5vr0b2hhS4Uzjuo7ebwPXHS9WtreL8CZksE0R4Fi5poA6PqGmefGrsRZnylz6UBshVVC3DO6geI/C5qEo4AZx5PWn6XQIMOYUnAE9g/Kq0mMDceF6btmCKnz5oKvOAP8B/SD3b5TMesExGhz0OialenW3VjMdSf35twBAnQSMAV8cEaSSA+OPAreJaR7+/3jHGdwIsxZQYqNzBf8jIKeBzy+M9B8wdZtZvZ76+lm6TLfHIoh4/EqZDngPdamPKMtuijHMH0U6tleGV8KbX2hd10JWym/Psp9hdZ4QGIGMRQ3R6xSztklgwmbHq4qMk2ypCy5nn/Lpc8AkQ3y2xFF1D4VsfauzgGsiGFTydHU9WRFnB0V56kJjTTuGOXtvXSgqzQ5AdRYHbaStGTAXkukdh27/ADj3cq3NnLGryo1gSYrun+z76cVbCJAPUlRs1qcHSxSqPSK+KcxsDvN2bc+yccZAJAwSXkr+z1TSTSiq//Jeh9XUjHl7FZKHS6bmXXzClNaeF4HYHhdAKT4gc68gh/h3jQMQC3c1ZJdIF2Vf8WCvvdv7Q5uT/ImCiFt7DgMk/c6TXeOcExCV/WUIgyW4PqJGPo726GK5fsZbxvXBgZKyuV150tYkTdXOp5DqMnE0DtduadTi7auLaLQ7ZJqHPk02ZMIqQB0O8Hi4d58zuWQsyQ4syosA7r85ejwYdiHXaJL6Jc+rfVNfb0VdIyI+G+1Kk2yzzBh0FdtuOqkW/MOL+wlWXKLsnM5QjXaj8iIZ3UyPjLSsSMd/iOfLWK3tDLom7XqKdoTx+euQfSARvN+AoH4dWl/tJ2z1N1Oc6O1k/IjaXCExVPvep+C3kIqiwjur0uCGnZ8QcpfnwYZ9ycj0xuyu7OYoUT0JK2Zr5ZIS41G4uqu/lvAdeWy9Aszxd4efPA4R9VAcOj6P9YWi24TSVl6N5z6mBXrT49Fcp2qoW62SCNN5yWi/Z1aDHg05+q2BxYmc8J4SDOxAiU0g1WqL2ILOiqBCJ9TLk2s1wqJ4wn95ySDbx3+hO89uUSeYnqAAWjcuqvqa8uDDQjhrrjqGtVLbftxI+HkdtQl3sapSqzihsgjA1DtbY3rv8RKaFbiupKR2hRm10l8hAmiirbCUcgqya3Idd5Ql49wmC/LpTi6yg5o2upPwX7y/7EseJ7cGZ9BJr5RehItd9ew9dmn7qg4GlsrBPsgPkWWzzY4oUZ9VAJPCaiIUDZDeHXaSgQvpx7A+5j66Mk2paDdR6krXH+HMLBNwiuuN0vfPwKfaM1jMpbM+6hvl91LLyj83mib+c012KqazGqVzkgMuupxjQXCprOd/tV1Yo73ved0IWpfKFuEyQJcL8ahy5pXqxwuMakmEdxtLzux7jphdHdQqBK9bGd9cZtLhONSwD8+tsZGl913+sz4H29eL5AWUnfQjghKeF8ZWBhj6Sx/OUqomn5TcPczBJIEOVK4q6xRtWrp8Ojnqrrun32zJ017NUKLafmF1Uu5NJTBJg4UuJKpIBlpHJAM4L+qZ9bAQdsJ1JVrMCk13bZuQQrNZDjXSiC9fIBpv+7XNM0+/v0g2zYPFW7VYRFTw8tX3jPTxTr0EIRsQ4tAp8XULd9qAOWKFFQ+85FbEAZfqXw135SDiIe1O2fHpyd7qdDPrcQTUc6yL2muE788n+YELDeQJY+WvLg6/WLz4Fzt0SsRVulFetPjNRV8LTwHvZ59TE4jOboz0M5QMm5q12pn/pHPC9Vw1sHj7PvhRykWygevyVH4YoCM83nCorj1MabU0ScDPBTxdt7eY6BWVtovLWoje2UERbG9bRQluWUfe8QLIuFKv9/aluC5P50nnv/HAHIXV6t81QNeKlLuJq9Z5i/9hnhgeuIbH0f5mRhgGOtU0BKC7h8eWyY+RSdnCBoO+Mv/aqgmCXtVh/tTCa0Zo38u4YLqjmTDR5wJ4Q+pme2fUDoVAUWEAZBGdSnwoZJ+fAx6T4TI1ON7GCMHXCuOkqRz5GtH9AhlzJsYT2IVHuYR6I/HMqJDdJqfwxOxA8hQEZKPddhsQGrPgenNQK7WRk56xsAtf/bFKzTvpcsEEu6UFAMYYGLqbmNLCA+EewJECXtOLMj8EpCYvqJpyuMpwfYg2oavwVqWluuKPziK5GHg53ABRm7fN2zG6ZJK1QrWBAv2FkULGB/5YxvYXIhX+pL0yxiJsrsHVz91ck7VhC6fhbtz/et+n2R21NO7ocwhEFBe9c4oPmc/TsIa2iAdVnkCJzbTPG2PVs9HY0DsMBQ/IeSMQge9b+ZZJ7rzbn6ocrEB6n1A1RF48RLooUtnjnyBvyIHyjIqPG1G0O6e6J0mi5tcDszA0+HUthLwDalIGdwnnLyrtS3hKV8v4cupcTHR2suAkgwONzIbsP+44HaVrT+qwotCnEVT/3S0NqyQrEP3a0vbvIiFzHceV3E6DJ6/8ThzwxjQCjcGGLLwPKBNE0lbrBSySMwsMBBgP91tZdi//y8oB7ZEWl8AV2YXHOW7GWuZ1QJL2Cud5s0ilBktQcIT7cdFjoz77NRZQ7b8hBNGF1UlhEyictHXV411QmZpylcfACm6FFxJ++5AobUxhZS5P4dl/WdN6NW8OyQSsZWrMrNWLNPXacOKoB5nYVIjDNPDwjUZoVOpge0HsUXu9y+P0v7SmskkUW5yfjbtGtvT+c6+tQRmFb4yOOhE6i5XC2JtpCryHrT7XpRAf7G3eUe6E5eNsEC+eucMrUf9H7YMQ3sbNdriU4kIy+pI3I1o6ixB7LQEtTTH2jsbFL4I+dh2GH20qU3Vi2k2534GEE3IxBqa8KmQMI+Knr/qVyKdLOja3UJm9xD3lGwfgQZ3ShkvYvI4zXvTW5lxj4FLGRs5vlkDhVLLASMsSwUtW0Mp2/uGtZQ9YKk9dNpP6zU8aZURCurMrEI62AMZJakzpXpxhdJ6sbPLJ+xaoIyYvX66U+KCJE3QwJt4FrolasAUFQt0+gGTVwakkZBbsCVTmY25991CXJoQJKw1FWnEsvvj83lIhYYRYpy56pSmfqsbyOnHGvsIGyXqDd0deWO7d+sbuXBmQ3IkvnxNnJF+c8lvmgO5c8lkDf4YETJ6+y9G2QBYn9UBbkzCVVOhYoRZQuqvAy5nC+Xu12bwxmjIEllVS9K0Nk4pEGRFYVqIT+prQmOfZOoliq351U+pw7G4l8oB+KR7WnCShdycvuTTZDpcMZ12X4R9rCm5itbZRD/V1wkVuGLUCUxTn7dktnCwKhTk0Vc0IpJmYUA9y3CN4oxDSDTa7FySSRIKbGmEj0/oe4M24Ndz10Ra201o8I4FfchTeHfddWV1JYl1jpdsJrOp3k2zSch34+juzdxGGY/ItX7M16TxkqrHf2LWdoV7gOOglZmsCpEb/LKX6ZUMJEoHL6ZhK5HvPlkRV2gclp0WFseCQG5D0PqvutDdt4geGO+jvSc3OQToFUXmUTkzsIxyXB0vcTxSEqYQk61B1euCb74DGzLsAyNp2rBAXGSzEmeafxZJMDEBad2ZMttOgJzQlfbR4zSNathayWsaV0vDX8gp6fvG5KjXqmtHqaezc/BLiz+GWTGS0GVqLWGoCP1fWYcgudJcF7Il/e00SNdPkm7O+RilVAqxB4/5zW4wfZUvg1poXy/qbPNCpYjLBAOWr9lBA8EBg9u5xPNFHKEpQz3vhfqyxS8KgOqHHo4mNw1fBgHmGBovqAQyju0LGhwkBRrnxlUn63TmwhwF1zEfWVbdlKtyPf28MISQDSBo0hQ2QBfp5x2reHcRL0j8wa9ZUT2uZkYDD9AHwXcpFFn+nayCeP/mouFDDqx2Xv4pfrLzbRgsdS4N5XZ0lB4rHiyAoJWE9HNogLSwrjeRoftS/5YwtaL+Pa0z7eH6NZfN25AlnPzQyyptqrQjIaUE84imF7W6ztFiW1pSMxbPB+EJCviNF/ghKFqPSgIZCWPUlWPWdDmuLAMrcuAT8k3LIzLbOVjBZGhsvqDKNFS3TEPUkv3xx6cjAAAA";
 var SUPA="https://myanlehtftniumeemlhr.supabase.co";
 var ANON="sb_publishable_j8B1tHtioL7o3Xrv3AYsdw_KFp3y8Qb";
 var vid=localStorage.getItem("mfm_chat_visitor");
 if(!vid){vid=(crypto.randomUUID?crypto.randomUUID():"v-"+Date.now()+"-"+Math.random().toString(36).slice(2));localStorage.setItem("mfm_chat_visitor",vid);}
 var fresh=localStorage.getItem("mfm_chat_v")!==VERSION;
 if(fresh){localStorage.removeItem("mfm_chat_hist");localStorage.removeItem("mfm_chat_btns");localStorage.setItem("mfm_chat_v",VERSION);}
 var css="#mfm-chat-btn{position:fixed;right:18px;bottom:18px;z-index:99999;background:#c49a2c;color:#1a1200;border:0;border-radius:999px;padding:14px 20px;font:800 15px system-ui;box-shadow:0 10px 30px rgba(0,0,0,.35);cursor:pointer}"
 +"#mfm-chat{position:fixed;right:18px;bottom:78px;z-index:99999;width:min(390px,calc(100vw - 20px));height:min(600px,calc(100dvh - 96px));background:#fff;color:#1a2332;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.4);display:none;flex-direction:column;overflow:hidden;font-family:system-ui}"
 +"@media(max-width:520px){#mfm-chat{right:10px;left:10px;width:auto;bottom:74px;height:min(78dvh,620px)}#mfm-chat-btn{right:12px;bottom:12px}}"
 +"#mfm-chat.open{display:flex}.mfm-h{background:#12233d;color:#fff;padding:13px 16px;display:flex;align-items:center;gap:10px}.mfm-av{width:36px;height:36px;border-radius:50%;background:#c49a2c;color:#1a1200;display:flex;align-items:center;justify-content:center;font-weight:900}.mfm-h b{display:block;font-size:15px}.mfm-h span{font-size:12px;color:#9fe8b1}.mfm-h button{margin-left:auto;background:none;border:0;color:#b9c7da;font-size:17px;cursor:pointer;padding:4px}"
 +"#mfm-msgs{flex:1;overflow:auto;padding:14px;background:#f7f5ef;scroll-behavior:smooth}.mfm-m{max-width:86%;padding:10px 13px;border-radius:16px;margin:0 0 8px;white-space:pre-wrap;line-height:1.45;font-size:14.5px;animation:mfmIn .25s ease}"
 +"@keyframes mfmIn{from{opacity:0;transform:translateY(6px)}to{opacity:1;transform:none}}"
 +".mfm-bot{background:#fff;border:1px solid #e3ddcf;border-bottom-left-radius:5px}.mfm-me{background:#12233d;color:#fff;margin-left:auto;border-bottom-right-radius:5px}.mfm-m a{color:#8a6d1f;font-weight:700;word-break:break-all}.mfm-me a{color:#ffd970}"
 +".mfm-typing{display:inline-flex;gap:4px;padding:13px}.mfm-typing i{width:7px;height:7px;border-radius:50%;background:#b6a77e;animation:mfmB 1s infinite}.mfm-typing i:nth-child(2){animation-delay:.15s}.mfm-typing i:nth-child(3){animation-delay:.3s}@keyframes mfmB{0%,100%{transform:none;opacity:.5}50%{transform:translateY(-4px);opacity:1}}"
 +"#mfm-btns{padding:8px 12px 4px;display:flex;gap:7px;flex-wrap:wrap;background:#f7f5ef;max-height:132px;overflow:auto}"
 +"#mfm-btns button{border:1.5px solid #c49a2c;background:#fff;color:#7a5f14;border-radius:999px;padding:8px 13px;cursor:pointer;font:600 13.5px system-ui;transition:.15s}"
 +"#mfm-btns button:hover{background:#c49a2c;color:#1a1200}#mfm-btns button:disabled{opacity:.45;cursor:default}"
 +".mfm-f{display:flex;gap:8px;padding:10px;background:#fff;border-top:1px solid #e3ddcf}.mfm-f input{flex:1;padding:12px;border:1px solid #ccc;border-radius:999px;font:inherit;font-size:15px;min-width:0}.mfm-f button{background:#c49a2c;border:0;border-radius:999px;padding:0 18px;font-weight:800;cursor:pointer}.mfm-f button:disabled{opacity:.5}"
 +".mfm-priv{font-size:10.5px;color:#778;padding:0 14px 9px;background:#fff;text-align:center}"
+"#mfm-teaser{position:fixed;right:18px;bottom:78px;z-index:99998;background:#fff;color:#1a2332;border:1px solid #e3ddcf;border-radius:16px;border-bottom-right-radius:5px;box-shadow:0 14px 40px rgba(0,0,0,.28);padding:13px 34px 13px 15px;font:500 14.5px system-ui;cursor:pointer;display:none;max-width:min(300px,calc(100vw - 40px));animation:mfmIn .35s ease}"
+"#mfm-teaser.show{display:block}#mfm-teaser b{display:block;font-size:14.5px}#mfm-teaser span{color:#5a6a80;font-size:13px}"
 +".mfm-avimg{width:38px;height:38px;border-radius:50%;object-fit:cover;flex:none;border:2px solid #c49a2c}" +".mfm-row{display:flex;gap:7px;align-items:flex-end;margin:0 0 8px}.mfm-row .mfm-m{margin:0}.mfm-row img{width:28px;height:28px;border-radius:50%;object-fit:cover;flex:none}" +"#mfm-chat-btn{display:flex;align-items:center;gap:9px}#mfm-chat-btn img{width:30px;height:30px;border-radius:50%;object-fit:cover;border:2px solid #fff}" +"#mfm-teaser{display:flex;gap:11px;align-items:center}#mfm-teaser img{width:46px;height:46px;border-radius:50%;object-fit:cover;flex:none}"
+"#mfm-teaser-x{position:absolute;top:5px;right:8px;background:none;border:0;color:#98a2b3;font-size:15px;cursor:pointer;padding:3px}";
 var st=document.createElement("style");st.textContent=css;document.head.appendChild(st);
 var btn=document.createElement("button");btn.id="mfm-chat-btn";btn.innerHTML='<img src="'+AVATAR+'" alt="Debra, Larry\'s assistant"> Live Chat';document.body.appendChild(btn);
 var teaser=document.createElement("div");teaser.id="mfm-teaser";teaser.setAttribute("role","button");teaser.setAttribute("aria-label","Open live chat");
 teaser.innerHTML='<button id="mfm-teaser-x" aria-label="Dismiss">✕</button><img src="'+AVATAR+'" alt="Debra"><div><b>Hi, I\'m Debra 👋</b><span>Larry\'s assistant — questions about getting started?</span></div>';
 document.body.appendChild(teaser);
 var box=document.createElement("div");box.id="mfm-chat";box.setAttribute("role","dialog");box.setAttribute("aria-label","Mortgage Free Movement live chat");
 box.innerHTML='<div class="mfm-h"><img class="mfm-avimg" src="'+AVATAR+'" alt="Debra"><div><b>Debra — Larry\'s assistant</b><span>● Online · replies right away</span></div><button id="mfm-restart" title="Restart chat" aria-label="Restart chat">↺</button><button id="mfm-close" aria-label="Close chat">✕</button></div>'
 +'<div id="mfm-msgs"></div><div id="mfm-btns"></div>'
 +'<form class="mfm-f"><input id="mfm-in" maxlength="500" placeholder="Type a message…" autocomplete="off"><input id="mfm-hp" tabindex="-1" autocomplete="off" style="display:none"><button type="submit" id="mfm-send">Send</button></form>'
 +'<div class="mfm-priv">Chat is logged to help you. Don’t share card details here. <a href="/privacy.html">Privacy</a> · Education only; no income guaranteed.</div>';
 document.body.appendChild(box);
 var msgs=box.querySelector("#mfm-msgs"),input=box.querySelector("#mfm-in"),btns=box.querySelector("#mfm-btns"),sendBtn=box.querySelector("#mfm-send");
 var busy=false,started=false;
 var hist=[];try{hist=JSON.parse(localStorage.getItem("mfm_chat_hist")||"[]")}catch(e){}
 function esc(t){return t.replace(/&/g,"&amp;").replace(/</g,"&lt;");}
 function add(text,me){var d=document.createElement("div");d.className="mfm-m "+(me?"mfm-me":"mfm-bot");
   d.innerHTML=esc(text).replace(/(https?:\/\/[^\s]+)/g,'<a href="$1" target="_blank" rel="noopener">$1</a>');
   if(me){msgs.appendChild(d);}
   else{var row=document.createElement("div");row.className="mfm-row";
     var im=document.createElement("img");im.src=AVATAR;im.alt="Debra";row.appendChild(im);row.appendChild(d);msgs.appendChild(row);}
   msgs.scrollTop=msgs.scrollHeight;return d;}
 function save(t,me){hist.push({t:t,me:me});hist=hist.slice(-60);localStorage.setItem("mfm_chat_hist",JSON.stringify(hist));}
 hist.forEach(function(h){add(h.t,h.me)});
 function setButtons(list){
   btns.innerHTML="";localStorage.setItem("mfm_chat_btns",JSON.stringify(list||[]));
   (list||[]).forEach(function(b){
     var el=document.createElement("button");el.type="button";el.textContent=b.label;
     el.onclick=function(){
       if(busy)return;
       if(b.action==="url"&&b.url){window.open(b.url,"_blank","noopener");return;}
       if(b.action==="scroll"){var t=document.getElementById(b.target||"inside");
         if(t){box.classList.remove("open");t.scrollIntoView({behavior:"smooth"});}
         else location.href="https://join.mortgagefreemovement.com/#inside";
         return;}
       send(b.value||b.label,b.label);
     };
     btns.appendChild(el);
   });
   msgs.scrollTop=msgs.scrollHeight;
 }
 try{setButtons(JSON.parse(localStorage.getItem("mfm_chat_btns")||"[]"))}catch(e){}
 function sleep(ms){return new Promise(function(r){setTimeout(r,ms)});}
 async function deliver(j){
   var replies=j.replies&&j.replies.length?j.replies:[j.reply||"Sorry — chat hit a snag. Email hello@mortgagefreemovement.com and we'll help."];
   for(var i=0;i<replies.length;i++){
     var t=add("",false);t.className+=" mfm-typing";t.innerHTML="<i></i><i></i><i></i>";msgs.scrollTop=msgs.scrollHeight;
     await sleep(Math.min(500+replies[i].length*7,1400));
     (t.parentNode&&t.parentNode.className==='mfm-row'?t.parentNode:t).remove();add(replies[i],false);save(replies[i],false);
   }
   setButtons(j.buttons||[]);
 }
 async function post(payload){
   var r=await fetch(SUPA+"/functions/v1/chat",{method:"POST",headers:{"Content-Type":"application/json",apikey:ANON,Authorization:"Bearer "+ANON},
     body:JSON.stringify(Object.assign({visitor_id:vid,page:location.href,website:box.querySelector("#mfm-hp").value},payload))});
   return r.json();
 }
 async function send(text,label){
   text=(text||"").trim();if(!text||busy)return;busy=true;sendBtn.disabled=true;
   btns.querySelectorAll("button").forEach(function(b){b.disabled=true});
   add(label||text,true);save(label||text,true);input.value="";
   try{await deliver(await post({message:text}));}
   catch(e){add("Sorry — chat hit a snag. Email hello@mortgagefreemovement.com and we'll help.",false);}
   busy=false;sendBtn.disabled=false;input.focus();
 }
 async function start(reset){
   if(busy)return;busy=true;started=true;
   try{await deliver(await post({action:"start",reset:!!reset}));}
   catch(e){add("Hey 👋 I'm Debra, Larry's assistant. Have you watched Step One and Step Two in full?",false);
     setButtons([{label:"✅ Yes, watched both",value:"Yes, I watched both in full"},{label:"▶️ Not yet",value:"Not yet"},{label:"❓ I have questions",value:"I have questions"}]);}
   busy=false;
 }
 function openChat(){teaser.classList.remove("show");sessionStorage.setItem("mfm_teaser_done","1");box.classList.add("open");
   if(!started&&!hist.length){start(fresh);}
   else if(!started){started=true;}
   setTimeout(function(){input.focus()},60);}
 btn.onclick=function(){box.classList.contains("open")?box.classList.remove("open"):openChat();};
 box.querySelector("#mfm-close").onclick=function(){box.classList.remove("open");};
 box.querySelector("#mfm-restart").onclick=function(){if(busy)return;hist=[];localStorage.removeItem("mfm_chat_hist");msgs.innerHTML="";setButtons([]);start(true);};
 document.querySelectorAll("[data-mfm-chat-open]").forEach(function(el){el.addEventListener("click",function(e){e.preventDefault();
   var m=el.getAttribute("data-mfm-chat-message");
   if(!started&&!hist.length){box.classList.add("open");started=true;
     // Ready To Go from the page: greet briefly, then run the confirmation flow.
     busy=true;add(m||"Ready To Go",true);save(m||"Ready To Go",true);
     post({action:"start",reset:fresh}).then(function(){busy=false;return send(m||"Ready To Go");})
       .catch(function(){busy=false;send(m||"Ready To Go");});
   }else{openChat();if(m)setTimeout(function(){send(m);},300);}
 });});
 teaser.onclick=function(){sessionStorage.setItem("mfm_teaser_done","1");teaser.classList.remove("show");openChat();};
 teaser.querySelector("#mfm-teaser-x").onclick=function(e){e.stopPropagation();sessionStorage.setItem("mfm_teaser_done","1");teaser.classList.remove("show");};
 if(!sessionStorage.getItem("mfm_teaser_done")&&!hist.length){
   setTimeout(function(){if(!box.classList.contains("open")&&!sessionStorage.getItem("mfm_teaser_done"))teaser.classList.add("show");},6000);
   setTimeout(function(){teaser.classList.remove("show");},30000);
 }
 box.querySelector("form").onsubmit=function(e){e.preventDefault();send(input.value);};
})();
