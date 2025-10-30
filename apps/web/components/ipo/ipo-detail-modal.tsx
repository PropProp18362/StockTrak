"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { 
  Calendar, 
  DollarSign, 
  Building2, 
  TrendingUp, 
  FileText, 
  ExternalLink,
  Share2,
  Download,
  AlertTriangle,
  CheckCircle
} from "lucide-react";

import {
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Modal,
  ModalContent,
  ModalHeader,
  ModalTitle,
  ModalDescription,
  ModalFooter,
  Skeleton
} from "@acme/ui";

import { useIPO } from "../../../lib/hooks/use-ipos";
import { useAnalytics } from "../../../providers/analytics-provider";

interface IPODetailModalProps {
  symbol: string;
  isOpen: boolean;
  onClose: () => void;
}

export function IPODetailModal({ symbol, isOpen, onClose }: IPODetailModalProps) {
  const { data: ipo, isLoading, error } = useIPO(symbol);
  const analytics = useAnalytics();
  const [activeTab, setActiveTab] = useState<"overview" | "financials" | "risks">("overview");

  if (!isOpen) return null;

  const handleShare = () => {
    analytics.track({ name: "ipo_shared", properties: { symbol } });
  };

  const handleDownloadProspectus = () => {
    analytics.track({ name: "prospectus_downloaded", properties: { symbol } });
  };

  if (error) {
    return (
      <Modal open={isOpen} onOpenChange={onClose}>
        <ModalContent className="max-w-2xl">
          <ModalHeader>
            <ModalTitle>Error</ModalTitle>
            <ModalDescription>
              Failed to load IPO details for {symbol}
            </ModalDescription>
          </ModalHeader>
          <ModalFooter>
            <Button onClick={onClose}>Close</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    );
  }

  return (
    <Modal open={isOpen} onOpenChange={onClose}>
      <ModalContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <ModalHeader>
          <div className="flex items-start justify-between">
            <div>
              <ModalTitle className="text-2xl">{symbol}</ModalTitle>
              <ModalDescription className="text-base mt-1">
                {ipo?.company || "Loading..."}
              </ModalDescription>
            </div>
            <div className="flex gap-2">
              {ipo?.prospectusUrl && (
                <Button variant="ghost" size="sm" onClick={handleDownloadProspectus}>
                  <Download className="h-4 w-4 mr-2" />
                  Prospectus
                </Button>
              )}
              <Button variant="ghost" size="sm" onClick={handleShare}>
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>
          </div>
        </ModalHeader>

        {/* Tabs */}
        <div className="flex gap-1 border-b border-white/10 mb-6">
          {(["overview", "financials", "risks"] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-4 py-2 text-sm font-medium transition-colors border-b-2 capitalize ${
                activeTab === tab
                  ? "border-primary text-primary"
                  : "border-transparent text-muted-foreground hover:text-foreground"
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-32 w-full" />
            <Skeleton className="h-48 w-full" />
            <Skeleton className="h-32 w-full" />
          </div>
        ) : (
          <div className="space-y-6">
            {activeTab === "overview" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                {/* Key Metrics */}
                <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                  <Card translucent>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Calendar className="h-4 w-4 text-primary" />
                        <p className="text-xs text-muted-foreground">Listing Date</p>
                      </div>
                      <p className="text-lg font-semibold">{ipo?.listingDate}</p>
                    </CardContent>
                  </Card>

                  <Card translucent>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <DollarSign className="h-4 w-4 text-primary" />
                        <p className="text-xs text-muted-foreground">Price Range</p>
                      </div>
                      <p className="text-lg font-semibold">
                        ${ipo?.priceRange[0]} - ${ipo?.priceRange[1]}
                      </p>
                    </CardContent>
                  </Card>

                  <Card translucent>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Building2 className="h-4 w-4 text-primary" />
                        <p className="text-xs text-muted-foreground">Exchange</p>
                      </div>
                      <p className="text-lg font-semibold">{ipo?.exchange || "TBD"}</p>
                    </CardContent>
                  </Card>

                  <Card translucent>
                    <CardContent className="p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <TrendingUp className="h-4 w-4 text-primary" />
                        <p className="text-xs text-muted-foreground">Demand</p>
                      </div>
                      <p className="text-lg font-semibold">{ipo?.oversubscribed || "TBD"}</p>
                    </CardContent>
                  </Card>
                </div>

                {/* Company Description */}
                {ipo?.spotlight && (
                  <Card translucent>
                    <CardHeader>
                      <CardTitle>Company Overview</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-muted-foreground leading-relaxed">{ipo.spotlight}</p>
                    </CardContent>
                  </Card>
                )}

                {/* Additional Details */}
                <div className="grid gap-4 md:grid-cols-2">
                  <Card translucent>
                    <CardHeader>
                      <CardTitle className="text-lg">Offering Details</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Lead Underwriter</span>
                        <span className="font-medium">{ipo?.leadUnderwriter}</span>
                      </div>
                      {ipo?.sharesOffered && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Shares Offered</span>
                          <span className="font-medium">{ipo.sharesOffered.toLocaleString()}</span>
                        </div>
                      )}
                      {ipo?.estimatedMarketCap && (
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">Est. Market Cap</span>
                          <span className="font-medium">
                            ${(ipo.estimatedMarketCap / 1000000).toFixed(0)}M
                          </span>
                        </div>
                      )}
                    </CardContent>
                  </Card>

                  <Card translucent>
                    <CardHeader>
                      <CardTitle className="text-lg">Market Context</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Sector</span>
                        <span className="font-medium">{ipo?.sector || "TBD"}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-muted-foreground">Status</span>
                        <span className="font-medium capitalize">{ipo?.status || "Upcoming"}</span>
                      </div>
                      {ipo?.prospectusUrl && (
                        <div className="flex items-center gap-2 pt-2">
                          <FileText className="h-4 w-4 text-primary" />
                          <a
                            href={ipo.prospectusUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-primary hover:underline flex items-center gap-1"
                          >
                            View Prospectus
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </div>
              </motion.div>
            )}

            {activeTab === "financials" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <Card translucent>
                  <CardHeader>
                    <CardTitle>Financial Metrics</CardTitle>
                    <CardDescription>
                      Key financial indicators and projections
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="h-64 flex items-center justify-center border border-dashed border-white/20 rounded-lg">
                      <p className="text-muted-foreground">Financial charts and metrics</p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {activeTab === "risks" && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-6"
              >
                <Card translucent>
                  <CardHeader>
                    <CardTitle>Risk Factors</CardTitle>
                    <CardDescription>
                      Key risks and considerations for investors
                    </CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-3">
                      {[
                        "Market volatility and sector-specific risks",
                        "Regulatory and compliance considerations",
                        "Competitive landscape and market positioning",
                        "Execution risk and operational challenges"
                      ].map((risk, index) => (
                        <div key={index} className="flex items-start gap-3">
                          <AlertTriangle className="h-4 w-4 text-yellow-400 mt-0.5 flex-shrink-0" />
                          <p className="text-sm text-muted-foreground">{risk}</p>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </div>
        )}

        <ModalFooter className="flex justify-between">
          <Button variant="ghost" onClick={onClose}>
            Close
          </Button>
          <div className="flex gap-2">
            <Button variant="outline">Add to Watchlist</Button>
            <Button>Allocate Capital</Button>
          </div>
        </ModalFooter>
      </ModalContent>
    </Modal>
  );
}