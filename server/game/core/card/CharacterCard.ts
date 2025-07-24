import type { ICardDataJson } from '../../../utils/cardData/CardDataInterfaces';
import type { ActionAbility } from '../ability/ActionAbility';
import type { Player } from '../Player';
import { WithCost } from './propertyMixins/Cost';
import { WithStandardAbilitySetup } from './propertyMixins/StandardAbilitySetup';
import { ZoneName } from '../Constants';
import { InPlayCard } from './baseClasses/InPlayCard';
import type { IPlayableCard } from './baseClasses/PlayableCard';

const CharacterCardParent = WithCost(WithStandardAbilitySetup(InPlayCard));

export class CharacterCardInternal extends CharacterCardParent {
    private _eventAbility: ActionAbility;  // It was EventAbility;  TODO: remove this?

    public constructor(owner: Player, cardData: ICardDataJson) {
        super(owner, cardData);
        // Contract.assertEqual(this.printedType, CardType.Character);

        // Contract.assertFalse(this.hasImplementationFile && !this._eventAbility, 'Event card\'s ability was not initialized');

        // currently the only constant abilities an event card can have are those that reduce cost, which are always active regardless of zone
        for (const constantAbility of this.constantAbilities) {
            constantAbility.registeredEffects = this.addEffectToEngine(constantAbility);
        }
    }


    public get defaultArena(): ZoneName.Play {
        throw new Error('Method not implemented.');
    }

    public get capturedUnits(): any[] {  //  : IUnitCard
        throw new Error('Method not implemented.');
    }

    public get lastPlayerToModifyHp(): Player {
        throw new Error('Method not implemented.');
    }

    public get isClone(): boolean {
        throw new Error('Method not implemented.');
    }

    public getCaptor(): any | null {  //  : IUnitCard
        throw new Error('Method not implemented.');
    }

    public isAttacking(): boolean {
        throw new Error('Method not implemented.');
    }

    public isCaptured(): boolean {
        throw new Error('Method not implemented.');
    }

    public isUpgraded(): boolean {
        throw new Error('Method not implemented.');
    }

    public hasExperience(): boolean {
        throw new Error('Method not implemented.');
    }

    public hasShield(): boolean {
        throw new Error('Method not implemented.');
    }

    public unregisterWhenPlayedKeywords() {
        throw new Error('Method not implemented.');
    }

    public unregisterAttackKeywords() {
        throw new Error('Method not implemented.');
    }

    public unregisterWhenDefeatedKeywords() {
        throw new Error('Method not implemented.');
    }

    public unregisterWhenCapturedKeywords() {
        throw new Error('Method not implemented.');
    }

    public checkDefeatedByOngoingEffect() {
        throw new Error('Method not implemented.');
    }

    public refreshWhileInPlayKeywordAbilityEffects() {
        throw new Error('Method not implemented.');
    }

    public unattachUpgrade(upgrade: any, event: any) {
        throw new Error('Method not implemented.');
    }

    public canAttachPilot(pilot: any): boolean {  //  : IUnitCard
        throw new Error('Method not implemented.');
    }

    public attachUpgrade(upgrade: any) {
        throw new Error('Method not implemented.');
    }

    public getMaxUnitAttackLimit(): number {
        throw new Error('Method not implemented.');
    }

    public override isPlayable(): this is IPlayableCard {
        return true;
    }


    protected override initializeForCurrentZone(prevZone?: ZoneName): void {
        super.initializeForCurrentZone(prevZone);

        switch (this.zoneName) {
            case ZoneName.Play:
                // this.setActiveAttackEnabled(true);
                // this.setDamageEnabled(true);
                this.setExertEnabled(true);
                // this.setUpgradesEnabled(true);
                // this.setCaptureZoneEnabled(true);
                break;

            case ZoneName.Inkwell:
                // this.setActiveAttackEnabled(false);
                // this.setDamageEnabled(false);
                this.setExertEnabled(true);
                // this.setUpgradesEnabled(false);
                // this.setCaptureZoneEnabled(false);
                break;

            default:
                // this.setActiveAttackEnabled(false);
                // this.setDamageEnabled(false);
                this.setExertEnabled(false);
                // this.setUpgradesEnabled(false);
                // this.setCaptureZoneEnabled(false);
                break;
        }
    }

    // public override checkIsAttachable(): void {
    //     Contract.assertTrue(this.hasSomeTrait(Trait.Pilot));
    // }
}


/** used for derived implementations classes. */
export class CharacterCard extends CharacterCardInternal {
    protected override state: never;
}
