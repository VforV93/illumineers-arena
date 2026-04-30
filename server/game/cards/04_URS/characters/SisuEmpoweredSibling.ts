import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import { ZoneName } from '../../../core/Constants';

// rules_text: Shift 6 (You may pay 6 to play this on top of one of your characters named Sisu.) I GOT THIS! When you play this character, banish all opposing characters with 2 or less.

export default class SisuEmpoweredSibling extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '125_URS',
            internalName: 'sisu_empowered sibling',
        };
    }

    public override setupCardAbilities(registrar) {
        registrar.addWhenPlayedAbility({
            title: 'I GOT THIS!',
            immediateEffect: AbilityHelper.immediateEffects.defeat((context) => ({
                target: context.game.allCards.filter(
                    (card) =>
                        card.isCharacter() &&
                        card.zoneName === ZoneName.Character &&
                        card.controller !== context.source.controller &&
                        card.getStrength() <= 2
                ),
            })),
        });
    }
}
