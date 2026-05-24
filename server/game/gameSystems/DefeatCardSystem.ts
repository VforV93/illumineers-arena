import type { AbilityContext } from '../core/ability/AbilityContext';
import { Card } from '../core/card/Card';
import type { ICharacterCard } from '../core/card/propertyMixins/CharacterProperties';
import type { MsgArg } from '../core/chat/GameChat';
import { AbilityRestriction, CardType, EventName, GameStateChangeRequired, ZoneName } from '../core/Constants';
import { CardTargetSystem, type ICardTargetSystemProperties } from '../core/gameSystem/CardTargetSystem';
import type { PlayerOrCard } from '../core/gameSystem/GameSystem';
import type { Player } from '../core/Player';
import * as Contract from '../core/utils/Contract';
import type { IDamageSource, IDefeatSource } from '../IDamageOrDefeatSource';
import { DefeatSourceType } from '../IDamageOrDefeatSource';

export interface IDefeatCardPropertiesBase extends ICardTargetSystemProperties {
    defeatSource?: IDamageSource | DefeatSourceType.Ability | DefeatSourceType.UniqueRule | DefeatSourceType.FrameworkEffect;
}

export interface IDefeatCardProperties extends IDefeatCardPropertiesBase {

    /**
     * Identifies the type of effect that triggered the defeat. If the defeat was caused by damage,
     * just pass in the damage source metadata. Otherwise, the defeat is due to an ability (default).
     */
    defeatSource?: IDamageSource | DefeatSourceType.Ability;
}

/** Records the "last known information" of a card before it left the arena, in case ability text needs to refer back to it. See SWU 8.12. */
export interface ILastKnownInformation {
    card: Card;
    title: string;
    controller: Player;
    arena: ZoneName;
    power?: number;
    hp?: number;
    type?: CardType;
    damage?: number;
    parentCard?: ICharacterCard;
    // upgrades?: IUpgradeCard[];
}

export class DefeatCardSystem<TContext extends AbilityContext = AbilityContext, TProperties extends IDefeatCardPropertiesBase = IDefeatCardProperties> extends CardTargetSystem<TContext, TProperties> {
    public override readonly name = 'defeat';
    public override readonly eventName = EventName.OnCardBanished;
    public override readonly costDescription = 'banishing {0}';
    public override effectDescription = 'banish {0}';
    protected override readonly targetTypeFilter = [CardType.Character, CardType.Item, CardType.Location];

    protected override readonly defaultProperties: Partial<IDefeatCardPropertiesBase> = {
        defeatSource: DefeatSourceType.Ability
    };

    public static defeatSourceCard(event): Card | undefined {
        if (!event) {
            return undefined;
        }

        Contract.assertTrue(event.name === EventName.OnCardBanished);

        const defeatSource: IDefeatSource = event.defeatSource;
        if (defeatSource.type === DefeatSourceType.Attack) {
            return defeatSource.attack.attacker;
        } else if (defeatSource.type === DefeatSourceType.NonCombatDamage || defeatSource.type === DefeatSourceType.Ability) {
            return defeatSource.card;
        }

        return undefined;
    }

    public eventHandler(event): void {
        const card: Card = event.card;
        Contract.assertTrue(card.canBeExerted());

        if (card.zoneName === ZoneName.Inkwell) {
            this.leavesResourceZoneEventHandler(card, event.context);
            // }
            // else if (card.isUpgrade()) {
            //     card.unattach(event);
            // }

            // if (card.isToken()) {
            //     // move the token out of the play area so that effect cleanup happens, then remove it from all card lists
            //     card.moveTo(ZoneName.OutsideTheGame);
            // } else if (card.isDeployableLeader() && card.deployed) {
            //     card.undeploy();
            // }
        } else if (card.isCharacter() && card.isInPlay()) {
            for (const shiftedCharacter of card.shiftedCharacterCards) {
                shiftedCharacter.moveTo(ZoneName.Discard);
            }
            if (card.parentLocation !== null) {
                card.removeFromLocation();
            }
            event.context.game.addAnimationEvent({
                type: 'BANISH_CARD',
                payload: {
                    cardId: card.uuid,
                    cardDefinitionId: card.internalName,
                    controllerId: card.controller.id,
                },
            });
            card.moveTo(ZoneName.Discard);
        } else if (card.isLocation()) {
            card.emptyLocation();
            event.context.game.addAnimationEvent({
                type: 'BANISH_CARD',
                payload: {
                    cardId: card.uuid,
                    cardDefinitionId: card.internalName,
                    controllerId: card.controller.id,
                },
            });
            card.moveTo(ZoneName.Discard);
        } else {
            event.context.game.addAnimationEvent({
                type: 'BANISH_CARD',
                payload: {
                    cardId: card.uuid,
                    cardDefinitionId: card.internalName,
                    controllerId: card.controller.id,
                },
            });
            card.moveTo(ZoneName.Discard);
        }
    }

    public override getTargetMessage(targets: PlayerOrCard | PlayerOrCard[], context: TContext): MsgArg[] {
        return super.getTargetMessage(targets, context).map((target) => {
            if (target instanceof Card && target.canBeExerted() && target.zoneName === ZoneName.Inkwell) {
                return {
                    format: '{0} {1}',
                    args: [
                        target.exerted ? 'an exerted' : 'a ready',
                        target,
                    ]
                };
            }
            return target;
        });
    }

    public override canAffectInternal(card: Card, context: TContext, additionalProperties: Partial<TProperties> = {}, mustChangeGameState = GameStateChangeRequired.None): boolean {
        if (card.zoneName !== ZoneName.Inkwell && (!card.canBeInPlay() || !card.isInPlay())) {
            return false;
        }
        const properties = this.generatePropertiesFromContext(context);
        if ((properties.isCost || mustChangeGameState !== GameStateChangeRequired.None) && card.hasRestriction(AbilityRestriction.BeBanished, context)) {
            return false;
        }
        return super.canAffectInternal(card, context);
    }

    protected override addPropertiesToEvent(event: any, card: Card, context: TContext, additionalProperties?: Partial<TProperties>): void {
        super.addPropertiesToEvent(event, card, context, additionalProperties);
        this.addDefeatSourceToEvent(event, card, context);
    }

    /** Generates metadata indicating what the source of the defeat is for relevant effects such as "when [X] attacks and defeats..." */
    private addDefeatSourceToEvent(event: any, card: Card, context: TContext) {
        // if this defeat is caused by damage, just use the same source as the damage event
        const { defeatSource } = this.generatePropertiesFromContext(context);

        const eventDefeatSource = this.buildDefeatSource(defeatSource, event, card, context);

        event.isDefeatedByAttacker = false;
        event.defeatSource = eventDefeatSource;

        try {
            if (eventDefeatSource.type === DefeatSourceType.Attack) {
                event.isDefeatedByAttacker = eventDefeatSource.damageDealtBy.includes(eventDefeatSource.attack.attacker);
            } else if ((eventDefeatSource.type === DefeatSourceType.Ability || eventDefeatSource.type === DefeatSourceType.NonCombatDamage) && eventDefeatSource.card.isCharacter()) {
                event.isDefeatedByAttacker = eventDefeatSource.card.isInPlay() &&
                  eventDefeatSource.card.isAttacking() &&
                  eventDefeatSource.card.activeAttack.targetIsCharacter((character) => character === card, true);
            }
        } catch (e) {
            debugger;
        }
    }

    protected buildDefeatSource(defeatSource: IDamageSource | DefeatSourceType.Ability | DefeatSourceType.UniqueRule | DefeatSourceType.FrameworkEffect, event: any, card: Card, context: TContext): IDefeatSource {
        if (typeof defeatSource === 'object') {
            if (defeatSource.type === DefeatSourceType.Attack) {
                return {
                    ...defeatSource,
                    player: defeatSource.damageDealtBy[0].controller // TODO: See if we can do this without [0]
                };
            }

            return {
                event,
                card: context.source,
                ...defeatSource,
                type: DefeatSourceType.NonCombatDamage,
            };
        }

        Contract.assertEqual(defeatSource, DefeatSourceType.Ability);

        // TODO: confirm that this works when the player controlling the ability is different than the player controlling the card (e.g., bounty)
        return {
            type: DefeatSourceType.Ability,
            player: context.player,
            card: context.source,
            event
        };
    }

    protected override updateEvent(event, card: Card, context: TContext, additionalProperties: Partial<TProperties>): void {
        super.updateEvent(event, card, context, additionalProperties);

        if (card.zoneName !== ZoneName.Inkwell) {
            this.addLeavesPlayPropertiesToEvent(event, card, context, additionalProperties);
        }

        this.addLastKnownInformationToEvent(event, card);
    }
}
