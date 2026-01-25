import type { AbilityContext } from '../core/ability/AbilityContext';
import { CardType, type ZoneName, RelativePlayer, EventName, AbilityRestriction, EffectName } from '../core/Constants';
import { CardTargetSystem, type ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import type { Card } from '../core/card/Card';
import type { Player } from '../core/Player';
import * as EnumHelpers from '../core/utils/EnumHelpers';
import { DamageSourceType } from '../IDamageOrDefeatSource';

export interface IPutIntoPlayProperties extends ICardTargetSystemProperties {
    controller?: Player | RelativePlayer;
    overrideZone?: ZoneName;
    entersExerted?: boolean;
    entersDamageAmount?: number;
}

export class PutIntoPlaySystem<TContext extends AbilityContext = AbilityContext> extends CardTargetSystem<TContext, IPutIntoPlayProperties> {
    public override readonly name = 'putIntoPlay';
    public override readonly eventName: EventName = EventName.OnUnitEntersPlay;
    public override readonly costDescription = 'putting {0} into play';

    protected override readonly targetTypeFilter = [CardType.Character, CardType.Location, CardType.Item];
    protected override defaultProperties: IPutIntoPlayProperties = {
        controller: RelativePlayer.Self,
        overrideZone: null,
        entersExerted: false,
        entersDamageAmount: 0
    };

    public eventHandler(event): void {
        event.card.moveTo(event.card.defaultZone);

        if (event.entersExerted) {
            event.card.exert();
        } else {
            event.card.ready();
        }

        if (event.card.type === CardType.Character) {
            event.card.makeFreshInk();
        }

        if (event.entersDamageAmount > 0) {
            event.card.addDamage(event.entersDamageAmount, { type: DamageSourceType.Ability, card: event.card, event: event });
        }
    }

    public override getEffectMessage(context: TContext): [string, any[]] {
        const { target } = this.generatePropertiesFromContext(context);
        return ['put {0} into play', [target]];
    }

    public override canAffectInternal(card: Card, context: TContext): boolean {
        const contextCopy = context.copy({ source: card });
        const player = this.getPutIntoPlayPlayer(contextCopy, card);
        if (!super.canAffectInternal(card, context)) {
            return false;
        } else if (!card.canBeInPlay() || card.isInPlay()) {
            return false;
            // } else if (
            //     card.zoneName === ZoneName.Inkwell &&
            //     !(context.playType === PlayType.Smuggle || context.playType === PlayType.PlayFromOutOfPlay)
            // ) {
            //     return false;
        } else if (card.hasRestriction(AbilityRestriction.EnterPlay, context)) {
            return false;
        } else if (player.hasRestriction(AbilityRestriction.PutIntoPlay, contextCopy)) {
            return false;
        }
        return true;
    }

    protected override addPropertiesToEvent(event, card: Card, context: TContext, additionalProperties: Partial<IPutIntoPlayProperties>): void {
        // TODO:rename this class and all related classes / methods as PutUnitIntoPlay
        const { controller, overrideZone, entersExerted, entersDamageAmount } = this.generatePropertiesFromContext(
            context,
            additionalProperties
        ) as IPutIntoPlayProperties;
        super.addPropertiesToEvent(event, card, context, additionalProperties);
        const newController = EnumHelpers.asConcretePlayer(controller, context.player);
        event.controller = controller;
        event.originalZone = overrideZone || card.zoneName;
        event.entersExerted = entersExerted || card.hasOngoingEffect(EffectName.EntersPlayExerted); /*  || (newController.hasOngoingEffect(EffectName.TokenUnitsEnterPlayReady) && EnumHelpers.isToken(card.type) )*/
        event.entersDamageAmount = entersDamageAmount;
        event.newController = newController;
        event.setPreResolutionEffect((event) => {
            const card: Card = event.card;
            if (card.canRegisterPreEnterPlayAbilities()) {
                for (const ability of card.getPreEnterPlayAbilities()) {
                    context.game.resolveAbility(ability.createContext(context.player, event));
                }
                context.game.queueSimpleStep(() => {
                    if (!event.entersExerted) {
                        event.entersExerted = card.hasOngoingEffect(EffectName.EntersPlayExerted); /* || (newController.hasOngoingEffect(EffectName.TokenUnitsEnterPlayReady)  && EnumHelpers.isToken(card.type) )*/
                    }
                }, `Update onUnitEntersPlay event after resolving pre-enter play abilities for ${card.internalName}`);
            }
        });
    }

    private getPutIntoPlayPlayer(context: AbilityContext, card: Card) {
        return context.player || card.owner;
    }
}

export class PutLocationIntoPlaySystem<TContext extends AbilityContext = AbilityContext> extends PutIntoPlaySystem<TContext> {
    public override readonly eventName = EventName.OnLocationEntersPlay;
    protected override readonly targetTypeFilter = [CardType.Location];
}

export class PutItemIntoPlaySystem<TContext extends AbilityContext = AbilityContext> extends PutIntoPlaySystem<TContext> {
    public override readonly eventName = EventName.OnItemEntersPlay;
    protected override readonly targetTypeFilter = [CardType.Item];
}
