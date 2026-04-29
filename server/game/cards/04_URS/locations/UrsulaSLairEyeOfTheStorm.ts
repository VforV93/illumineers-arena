import AbilityHelper from '../../../AbilityHelper';
import { LocationCard } from '../../../core/card/LocationCard';
import type { IInPlayCardAbilityRegistrar } from '../../../core/card/AbilityRegistrationInterfaces';
import { DefeatSourceType } from '../../../IDamageOrDefeatSource';

// rules_text: SLIPPERY HALLS Whenever a character is banished in a challenge while here, you may return them to your hand. SEAT OF POWER Characters named Ursula get +1 while here.

export default class UrsulaSLairEyeOfTheStorm extends LocationCard {
    protected override getImplementationId () {
        return {
            id: '68_URS',
            internalName: 'ursula\'s lair_eye of the storm',
        };
    }

    public override setupCardAbilities(registrar: IInPlayCardAbilityRegistrar<this>) {
        registrar.addTriggeredAbility({
            title: '[SLIPPERY HALLS] Whenever a character is banished in a challenge while here, you may return them to your hand.',
            optional: true,
            when: {
                onCardBanished: (event, context) => {
                    const wasHere = event.lastKnownInformation?.parentLocation === context.source;
                    return event.card.isCharacter() &&
                      context.source.owner === context.player &&
                      wasHere &&
                      event.defeatSource?.type === DefeatSourceType.Attack;
                },
            },
            immediateEffect: AbilityHelper.immediateEffects.returnToHand((context) => ({
                target: context.event.card
            }))
        });

        registrar.addConstantAbility({
            title: '[SEAT OF POWER] Characters named Ursula get +1 <STRENGTH> while here.',
            matchTarget: (card, context) =>
                card.isCharacter() &&
                card.isInLocation(context.source) &&
                card.hasName('Ursula'),
            ongoingEffect: AbilityHelper.ongoingEffects.modifyStats({
                strength: 1,
                willpower: 0,
                lore: 0,
                moveCost: 0,
                singerValue: 0,
            }),
        });
    }
}
