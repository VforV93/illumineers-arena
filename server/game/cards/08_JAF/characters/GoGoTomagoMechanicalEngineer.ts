import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';

import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { Subtype } from '../../../core/Constants';


export default class GoGoTomagoMechanicalEngineer extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '159_JAF',
            internalName: 'go go tomago_mechanical engineer',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addTriggeredAbility({
            title: '[NEED THIS!] When you play a Floodborn character on this card, you may put the top card of your deck into your inkwell facedown and exerted.',
            when: {
                onShiftDeclared: (event, context) =>
                    context.source.owner === context.player &&
                    context.source === event.shiftedCharacter &&
                    event.shiftingCharacter.hasSomeSubtype(Subtype.Floodborn)
            },
            optional: true,
            immediateEffect: AbilityHelper.immediateEffects.inkCard((context) => ({
                target: context.player.getTopCardOfDeck()
            }))
        });
    }
}
