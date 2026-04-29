import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { CardType, RelativePlayer, ZoneName } from '../../../core/Constants';

// rules_text: Shift 3 (You may pay 3 to play this on top of one of your characters named Cruella De Vil.) OH, NO YOU DON'T Whenever this character quests, chosen opposing character gets -2 this turn.
// flavor_text: It's ink couture, darling. I wear only the best!

export default class CruellaDeVilPerfectlyWretched extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '145_ROF',
            internalName: 'cruella de vil_perfectly wretched',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addWhenQuestTriggeredAbility({
            title: '[OH, NO YOU DON\'T] Whenever this character quests, chosen opposing character gets -2 this turn.',
            targetResolver: {
                cardTypeFilter: CardType.Character,
                controller: RelativePlayer.Opponent,
                zoneFilter: ZoneName.Character,
                immediateEffect: AbilityHelper.immediateEffects.forThisTurnCardEffect((context) => ({
                    target: context.target,
                    effect: AbilityHelper.ongoingEffects.modifyStats({ strength: -2, willpower: 0, lore: 0, moveCost: 0, singerValue: 0 }),
                })),
            },
        });
    }
}
