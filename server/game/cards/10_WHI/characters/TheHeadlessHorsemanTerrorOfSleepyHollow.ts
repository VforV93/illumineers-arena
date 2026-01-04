import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

export default class TheHeadlessHorsemanTerrorOfSleepyHollow extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '125_WHI',
            internalName: 'the headless horseman_terror of sleepy hollow',
        };
    }

    public override setupCardAbilities() {
        this.addWhenPlayedAbility({
            title: '[LEAVES NO TRACE] When you play this character, banish chosen opposing character with 2 or less.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                cardCondition: (card) => card.isCharacter() && card.damage <= 2,
                immediateEffect: AbilityHelper.immediateEffects.defeat()
            }
        });

        this.addTriggeredAbility({
            title: '[GATHERING STRENGTH] During your turn, whenever an opposing character is banished, each of your characters gets +1<STRENGTH> this turn.',
            when: {
                onCardBanished: (event, context) =>
                    event.player === context.player && context.source.owner === context.game.actionPhaseActivePlayer && event.card.owner === context.player.opponent
            },
            immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                target: context.source.owner.filterCardsInPlay((card) => card.isCharacter()),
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