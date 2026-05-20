import type { ZoneFilter } from '../Constants';
import { AbilityType, ZoneName, RelativePlayer, WildcardRelativePlayer, WildcardZoneName } from '../Constants';
import * as Contract from '../utils/Contract';
import * as EnumHelpers from '../utils/EnumHelpers';
import type { Card } from '../card/Card';
import type Game from '../Game';
import { CardAbilityStep } from './CardAbilityStep';
import type { AbilityContext } from './AbilityContext';
import type { IPlayerOrCardAbilityState } from './PlayerOrCardAbility';
import { registerStateBase } from '../state/class-decorators';
import { UnlimitedAbilityLimit } from './AbilityLimit';

export interface ICardAbilityState extends IPlayerOrCardAbilityState {
    placeholder?: false;
}

@registerStateBase()
export abstract class CardAbility extends CardAbilityStep {
    public readonly abilityIdentifier: string;
    public readonly gainAbilitySource: Card;
    public readonly zoneFilter: ZoneFilter | ZoneFilter[];
    public readonly printedAbility: boolean;
    public readonly hideFromPanel: boolean;

    public constructor(game: Game, card: Card, properties, type = AbilityType.Effect) {
        super(game, card, properties, type);

        this.limit = properties.limit || new UnlimitedAbilityLimit(this.game);
        this.limit.registerEvents();
        this.limit.ability = this;

        this.printedAbility = properties.printedAbility ?? true;
        this.hideFromPanel = properties.hideFromPanel ?? false;
        this.zoneFilter = this.zoneOrDefault(card, properties.zoneFilter);
        this.cannotTargetFirst = !!properties.cannotTargetFirst;
        this.gainAbilitySource = properties.gainAbilitySource;

        // if an ability name wasn't provided, assume this ability was created for some one-off purpose and not attached to the card
        this.abilityIdentifier = properties.abilityIdentifier || `${this.card.internalName}_anonymous`;
    }

    private zoneOrDefault(card, zone): ZoneFilter {
        if (zone != null) {
            return zone;
        }

        if (card.isAction() || card.isSong()) {
            return ZoneName.Hand;
        }

        if (card.isCharacter() || card.isItem() || card.isLocation()) {
            return WildcardZoneName.AnyPlay;
        }

        Contract.fail(`Unknown card type for card: ${card.internalName}`);
    }

    protected controllerMeetsRequirements(context) {
        switch (this.canBeTriggeredBy) {
            case WildcardRelativePlayer.Any:
                return true;
            case RelativePlayer.Self:
                return context.player === context.source.controller;
            case RelativePlayer.Opponent:
                return context.player === context.source.controller.opponent;
            default:
                Contract.fail(`Unexpected value for relative player: ${this.canBeTriggeredBy}`);
        }
    }

    public override meetsRequirements(context, ignoredRequirements: string[] = [], thisStepOnly = false) {
        if (!ignoredRequirements.includes('player') && !this.controllerMeetsRequirements(context)) {
            return 'player';
        }

        if (
            (this.isActivatedAbility() && !this.card.canTriggerAbilities(context, ignoredRequirements)) ||
            (this.card.isAction() && !this.card.canPlay(context, context.playType))
        ) {
            return 'cannotTrigger';
        }

        if (this.isKeywordAbility() && !this.card.canInitiateKeywords(context)) {
            return 'cannotInitiate';
        }

        if (!ignoredRequirements.includes('limit') && this.limit.isAtMax(context.player)) {
            return 'limit';
        }

        return super.meetsRequirements(context, ignoredRequirements, thisStepOnly);
    }

    public getAdjustedCost(context: AbilityContext) {
        const inkCost = this.getCosts(context).find((cost) => cost.isInkCost());
        return inkCost ? inkCost.getAdjustedCost(context) : 0;
    }

    protected isInValidZone(context) {
        return this.card.isAction()
            ? context.player.isCardInPlayableZone(context.source, context.playType)
            : EnumHelpers.cardZoneMatches(this.card.zoneName, this.zoneFilter);
    }

    private getZoneMessage(zone, context) {
        if (zone.matchTarget(/^\b[0-9a-f]{8}\b-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-\b[0-9a-f]{12}\b$/i)) {
            // it's a uuid
            const source = context.game.findAnyCardInPlayByUuid(zone);
            if (source) {
                return `cards set aside by ${source.name}`;
            }
            return 'out of play area';
        }
        return zone;
    }

    public override displayMessage(context: AbilityContext, messageVerb = context.source.isAction() ? 'plays' : 'uses') {
        super.displayMessage(context, messageVerb);
    }

    public override isActivatedAbility() {
        return [AbilityType.Effect, AbilityType.Event, AbilityType.Triggered].includes(this.type);
    }

    public override isCardAbility(): this is CardAbility {
        return true;
    }
}
