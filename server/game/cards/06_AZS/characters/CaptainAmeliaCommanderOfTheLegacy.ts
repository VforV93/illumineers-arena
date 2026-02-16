import AbilityHelper from '../../../AbilityHelper';
import { CharacterCard } from '../../../core/card/CharacterCard';
import type { ICharacterAbilityRegistar } from '../../../core/card/propertyMixins/CharacterProperties';
import { AbilityRestriction, Duration, KeywordName, Subtype } from '../../../core/Constants';


// rules_text: DRIVELING GALOOTS This character can't be challenged by Pirate characters. EVERYTHING SHIPSHAPE While being challenged, your other characters gain Resist +1. (Damage dealt to them is reduced by 1.)

export default class CaptainAmeliaCommanderOfTheLegacy extends CharacterCard {
    protected override getImplementationId () {
        return {
            id: '192_AZS',
            internalName: 'captain amelia_commander of the legacy',
        };
    }

    public override setupCardAbilities(registrar: ICharacterAbilityRegistar<this>) {
        registrar.addConstantAbility({
            title: '[DRIVELING GALOOTS] This character can\'t be challenged by Pirate characters',
            ongoingEffect: AbilityHelper.ongoingEffects.cardCannot({
                cannot: AbilityRestriction.BeAttacked,
                restrictedActionCondition: (context, _source) => context.source.hasSomeSubtype(Subtype.Pirate)
            })
        });

        registrar.addTriggeredAbility({
            title: '[EVERYTHING SHIPSHAPE] While being challenged, your other characters gain Resist +1.',
            when: {
                onAttackDeclared: (event, context) => event.attack.targets.some((target) => target.owner === context.source.owner)
            },
            immediateEffect: AbilityHelper.immediateEffects.cardLastingEffect((context) => ({
                target: context.source.owner.getPlayCharacters().filter((character) => character.uuid !== context.source.uuid),
                duration: Duration.UntilEndOfAttack,
                effect: AbilityHelper.ongoingEffects.gainKeyword({ keyword: KeywordName.Resist, amount: 1 })
            }))
        });
    }
}
