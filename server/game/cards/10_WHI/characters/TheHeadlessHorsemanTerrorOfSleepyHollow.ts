import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';

export default class TheHeadlessHorsemanTerrorOfSleepyHollow extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '125_WHI',
            internalName: 'the headless horseman_terror of sleepy hollow',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenPlayedAbility({
            title: '[LEAVES NO TRACE] When you play this character, banish chosen opposing character with 2 <STRENGTH> or less.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.getStrength() <= 2,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });

        registrar.addTriggeredAbility({
            title: '[GATHERING STRENGTH] During your turn, whenever an opposing character is banished, each of your characters gets +1<STRENGTH> this turn.',
            when: {
                onCardBanished: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer && event.card.owner === context.player.opponent
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source.owner.getPlayCharacters(),
                effect: AbilityHelper.ongoingEffects.modifyStats({
                    strength: 1,
                    willpower: 0,
                    lore: 0,
                    moveCost: 0,
                    singerValue: 0
                }),
            }))
        });
    }
}